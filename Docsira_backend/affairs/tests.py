import io
import tempfile
import os
import zipfile

from django.core.files.uploadedfile import SimpleUploadedFile
from django.conf import settings
from django.test import override_settings
from django.urls import reverse
from rest_framework.test import APITestCase

from Client.models import Client as ClientModel
from account.models import Collaborator, CustomUser
from sira.models import SiraCategory, SiraFolderHistory
from .models import Affair, AffairComment, ArchiveFolder, DashboardDeadline, Document


class AffairDocumentsApiTests(APITestCase):
	def setUp(self):
		self.media_directory = tempfile.TemporaryDirectory()
		media_settings = override_settings(MEDIA_ROOT=self.media_directory.name)
		media_settings.enable()
		self.addCleanup(media_settings.disable)
		self.addCleanup(self.media_directory.cleanup)

		self.user = CustomUser.objects.create_user(username="firm-owner", password="test-password")
		self.client_record = ClientModel.objects.create(
			type_client="PERSONNE_PHYSIQUE",
			nom="Doe",
			prenoms="Jane",
			telephone_1="0700000000",
			charge_de_clientele=self.user,
		)
		self.affair = Affair.objects.create(
			title="Dossier de test",
			type_affair="AUTRE",
			firm=self.user,
			client=self.client_record,
		)
		self.client.force_authenticate(user=self.user)
		self.url = reverse("affair-documents", kwargs={"affair_id": self.affair.pk})

	def test_upload_multiple_files_and_list_them(self):
		response = self.client.post(
			self.url,
			{
				"files": [
					SimpleUploadedFile("contrat.pdf", b"pdf content", content_type="application/pdf"),
					SimpleUploadedFile(
						"annexe.docx",
						b"docx content",
						content_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
					),
				]
			},
			format="multipart",
		)

		self.assertEqual(response.status_code, 201)
		self.assertEqual(len(response.data), 2)
		self.assertEqual(Document.objects.filter(affair=self.affair).count(), 2)
		first = Document.objects.get(affair=self.affair, relation=Document.Relation.INITIAL)
		second = Document.objects.get(affair=self.affair, relation=Document.Relation.ADDED)
		self.assertIsNone(first.parent)
		self.assertEqual(second.parent_id, first.id)
		expected_directory = os.path.relpath(self.affair.path_affair, settings.MEDIA_ROOT).replace("\\", "/")
		self.assertEqual(os.path.dirname(first.file.name), expected_directory)
		self.assertEqual(os.path.dirname(second.file.name), expected_directory)
		self.affair.refresh_from_db()
		self.assertEqual(self.affair.statut, "EN_COURS")

		list_response = self.client.get(self.url)
		self.assertEqual(list_response.status_code, 200)
		self.assertEqual(list_response.data["count"], 2)
		self.assertEqual(len(list_response.data["results"]), 2)
		self.assertEqual({item["file_name"] for item in list_response.data["results"]}, {"contrat.pdf", "annexe.docx"})

	def test_affair_documents_pagination(self):
		upload_resp = self.client.post(
			self.url,
			{
				"files": [
					SimpleUploadedFile("doc1.pdf", b"%PDF-1.4 1", content_type="application/pdf"),
					SimpleUploadedFile("doc2.pdf", b"%PDF-1.4 2", content_type="application/pdf"),
					SimpleUploadedFile("doc3.pdf", b"%PDF-1.4 3", content_type="application/pdf"),
				]
			},
			format="multipart",
		)
		self.assertEqual(upload_resp.status_code, 201)

		page1 = self.client.get(self.url + "?page=1&page_size=2")
		self.assertEqual(page1.status_code, 200)
		self.assertEqual(page1.data["count"], 3)
		self.assertEqual(len(page1.data["results"]), 2)
		self.assertIsNotNone(page1.data["next"])

		page2 = self.client.get(self.url + "?page=2&page_size=2")
		self.assertEqual(page2.status_code, 200)
		self.assertEqual(len(page2.data["results"]), 1)
		self.assertIsNone(page2.data["next"])

	def test_reject_disallowed_document_formats_and_allow_images(self):
		for filename, content_type in [
			("notes.txt", "text/plain"),
			("tableau.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"),
		]:
			response = self.client.post(
				self.url,
				{"files": [SimpleUploadedFile(filename, b"dummy", content_type=content_type)]},
				format="multipart",
			)
			self.assertEqual(response.status_code, 400)
			self.assertIn("files", response.data)
			self.assertIn("error", response.data)

		self.assertEqual(Document.objects.filter(affair=self.affair).count(), 0)

		img_response = self.client.post(
			self.url,
			{"files": [SimpleUploadedFile("piece_identite.png", b"\x89PNG\r\n\x1a\n", content_type="image/png")]},
			format="multipart",
		)
		self.assertEqual(img_response.status_code, 201)
		self.assertEqual(Document.objects.filter(affair=self.affair).count(), 1)

	def test_download_document_and_firm_isolation(self):
		upload_resp = self.client.post(
			self.url,
			{"files": [SimpleUploadedFile("statuts.pdf", b"%PDF-1.4 content", content_type="application/pdf")]},
			format="multipart",
		)
		self.assertEqual(upload_resp.status_code, 201)
		doc_id = upload_resp.data[0]["id"]
		download_url = reverse("document-download", kwargs={"document_id": doc_id})

		response = self.client.get(download_url)
		self.assertEqual(response.status_code, 200)
		content = b"".join(response.streaming_content)
		response.close()
		self.assertEqual(content, b"%PDF-1.4 content")

		other_user = CustomUser.objects.create_user(username="other-firm-dl", password="test-password")
		self.client.force_authenticate(user=other_user)
		other_resp = self.client.get(download_url)
		self.assertEqual(other_resp.status_code, 404)

	def test_upload_new_document_version(self):
		upload_resp = self.client.post(
			self.url,
			{"files": [SimpleUploadedFile("contrat_v1.doc", b"v1 content", content_type="application/msword")]},
			format="multipart",
		)
		self.assertEqual(upload_resp.status_code, 201)
		v1_id = upload_resp.data[0]["id"]
		self.assertTrue(upload_resp.data[0]["created_by_name"])
		self.assertIsNone(upload_resp.data[0]["updated_by_name"])
		v1_creator_name = upload_resp.data[0]["created_by_name"]
		version_url = reverse("document-versions", kwargs={"document_id": v1_id})

		# Rejeter les formats autres que PDF/Word
		bad_resp = self.client.post(
			version_url,
			{"file": SimpleUploadedFile("bad.txt", b"text", content_type="text/plain")},
			format="multipart",
		)
		self.assertEqual(bad_resp.status_code, 400)

		# Collaborateur qui dépose v2 : Créé par reste v1, Mis à jour par = collaborateur
		collab_ver = CustomUser.objects.create_user(
			username="collab-ver",
			first_name="Moussa",
			last_name="Diop",
			password="test-password",
			account_type=CustomUser.AccountType.COLLABORATOR,
		)
		Collaborator.objects.create(main_account=self.user, user=collab_ver, role=Collaborator.Roles.EDITOR)
		self.client.force_authenticate(user=collab_ver)

		# Accepter v2 Word/PDF avec note de version
		v2_resp = self.client.post(
			version_url,
			{
				"file": SimpleUploadedFile("contrat_v2.docx", b"v2 content", content_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document"),
				"version_note": "Correction clause 4",
			},
			format="multipart",
		)
		self.assertEqual(v2_resp.status_code, 201)
		v2_id = v2_resp.data["id"]
		self.assertEqual(v2_resp.data["version"], 2)
		self.assertEqual(v2_resp.data["version_note"], "Correction clause 4")
		self.assertEqual(v2_resp.data["relation"], Document.Relation.UPDATED)
		self.assertEqual(str(v2_resp.data["parent"]), str(v1_id))
		self.assertEqual(v2_resp.data["created_by_name"], v1_creator_name)
		self.assertEqual(v2_resp.data["updated_by_name"], "Moussa Diop (Collaborateur)")
		self.client.force_authenticate(user=self.user)

		# Poster v3 sur v1 alors que v2 existe déjà doit rattacher v3 à v2
		v3_resp = self.client.post(
			version_url,
			{
				"file": SimpleUploadedFile("contrat_v3.pdf", b"%PDF-1.4 v3 content", content_type="application/pdf"),
				"version_note": "Version signée",
			},
			format="multipart",
		)
		self.assertEqual(v3_resp.status_code, 201)
		self.assertEqual(v3_resp.data["version"], 3)
		self.assertEqual(str(v3_resp.data["parent"]), str(v2_id))

		# GET /versions/ renvoie la lignée complète (v3 -> v2 -> v1) sans mélanger d'autres documents
		versions_resp = self.client.get(version_url)
		self.assertEqual(versions_resp.status_code, 200)
		self.assertEqual(versions_resp.data["count"], 3)
		self.assertEqual([item["version"] for item in versions_resp.data["results"]], [3, 2, 1])

		# Restaurer v1 -> crée v4 non destructive avec contenu binaire de v1
		restore_url = reverse("document-version-restore", kwargs={"document_id": v1_id})
		restore_resp = self.client.post(restore_url, {}, format="json")
		self.assertEqual(restore_resp.status_code, 201)
		v4_id = restore_resp.data["id"]
		self.assertEqual(restore_resp.data["version"], 4)
		self.assertIn("v1", restore_resp.data["version_note"])
		dl_resp = self.client.get(reverse("document-download", kwargs={"document_id": v4_id}))
		self.assertEqual(b"".join(dl_resp.streaming_content), b"v1 content")
		dl_resp.close()

		# Validation du document -> journalisée dans SiraFolderHistory
		val_resp = self.client.patch(reverse("document-id", kwargs={"document_id": v4_id}), {"valide": True}, format="json")
		self.assertEqual(val_resp.status_code, 200)
		self.assertTrue(val_resp.data["valide"])

		history_url = reverse("sira-affair-history", kwargs={"affair_id": self.affair.pk})
		ver_history = self.client.get(history_url + "?action_type=NOUVELLE_VERSION")
		self.assertEqual(ver_history.status_code, 200)
		self.assertGreaterEqual(ver_history.data["count"], 3)

		val_history = self.client.get(history_url + "?action_type=VALIDATION_DOCUMENT")
		self.assertEqual(val_history.status_code, 200)
		self.assertEqual(val_history.data["count"], 1)

		other_user = CustomUser.objects.create_user(username="other-firm-ver", password="test-password")
		self.client.force_authenticate(user=other_user)
		self.assertEqual(self.client.get(version_url).status_code, 404)
		self.assertEqual(self.client.get(history_url).status_code, 404)
		other_resp = self.client.post(
			version_url,
			{"file": SimpleUploadedFile("hack.pdf", b"hack", content_type="application/pdf")},
			format="multipart",
		)
		self.assertEqual(other_resp.status_code, 404)

	def test_upload_requires_at_least_one_file(self):
		response = self.client.post(self.url, {}, format="multipart")

		self.assertEqual(response.status_code, 400)
		self.assertIn("files", response.data)

	def test_other_firm_cannot_list_or_upload_documents(self):
		other_user = CustomUser.objects.create_user(username="other-firm", password="test-password")
		self.client.force_authenticate(user=other_user)

		list_response = self.client.get(self.url)
		upload_response = self.client.post(
			self.url,
			{"files": [SimpleUploadedFile("secret.pdf", b"secret")]},
			format="multipart",
		)

		self.assertEqual(list_response.status_code, 403)
		self.assertEqual(upload_response.status_code, 403)
		self.assertFalse(Document.objects.filter(affair=self.affair).exists())

	def test_archive_list_and_restore_affair(self):
		archive_url = reverse("affair-archive", kwargs={"affair_id": self.affair.pk})
		archive_list_url = reverse("affair-archives")

		archive_response = self.client.post(archive_url)
		self.assertEqual(archive_response.status_code, 200)
		self.affair.refresh_from_db()
		self.assertTrue(self.affair.is_archived)

		archived_response = self.client.get(archive_list_url)
		self.assertEqual(archived_response.status_code, 200)
		self.assertEqual([item["id"] for item in archived_response.data["results"]], [str(self.affair.pk)])

		active_response = self.client.get(reverse("affair-list"))
		self.assertEqual(active_response.status_code, 200)
		self.assertEqual(active_response.data["results"], [])

		restore_response = self.client.delete(archive_url)
		self.assertEqual(restore_response.status_code, 200)
		self.affair.refresh_from_db()
		self.assertFalse(self.affair.is_archived)

	def test_rename_and_move_document_to_another_affair(self):
		upload_resp = self.client.post(
			self.url,
			{"files": [SimpleUploadedFile("piece.pdf", b"%PDF-1.4 data", content_type="application/pdf")]},
			format="multipart",
		)
		self.assertEqual(upload_resp.status_code, 201)
		doc_id = upload_resp.data[0]["id"]
		doc_url = reverse("document-id", kwargs={"document_id": doc_id})

		# 1. Renommer
		rename_resp = self.client.patch(doc_url, {"title": "Statuts signés"}, format="json")
		self.assertEqual(rename_resp.status_code, 200)
		self.assertEqual(rename_resp.data["title"], "Statuts signés")

		# 2. Déplacer vers un autre dossier du même cabinet
		other_affair = Affair.objects.create(
			title="Dossier cible",
			type_affair="AUTRE",
			firm=self.user,
			client=self.client_record,
		)
		move_resp = self.client.patch(doc_url, {"affair": str(other_affair.pk)}, format="json")
		self.assertEqual(move_resp.status_code, 200)
		self.assertEqual(str(move_resp.data["affair"]), str(other_affair.pk))
		self.assertEqual(Document.objects.filter(affair=self.affair).count(), 0)
		self.assertEqual(Document.objects.filter(affair=other_affair).count(), 1)

	def test_create_public_access_and_revoke_share_link(self):
		upload_resp = self.client.post(
			self.url,
			{"files": [SimpleUploadedFile("rapport.pdf", b"%PDF-1.4 shared", content_type="application/pdf")]},
			format="multipart",
		)
		self.assertEqual(upload_resp.status_code, 201)
		doc_id = upload_resp.data[0]["id"]
		links_url = reverse("document-share-links", kwargs={"document_id": doc_id})

		# Création du lien
		create_resp = self.client.post(links_url, {"expires_in_days": 7}, format="json")
		self.assertEqual(create_resp.status_code, 201)
		token = create_resp.data["token"]
		link_id = create_resp.data["id"]
		self.assertIn(f"/affairs/share/{token}/", create_resp.data["share_url"])

		# Accès public sans authentification
		public_url = reverse("public-document-share", kwargs={"token": token})
		self.client.force_authenticate(user=None)
		public_resp = self.client.get(public_url)
		self.assertEqual(public_resp.status_code, 200)
		content = b"".join(public_resp.streaming_content)
		public_resp.close()
		self.assertEqual(content, b"%PDF-1.4 shared")

		# Vérifier l'incrément download_count et révoquer
		self.client.force_authenticate(user=self.user)
		list_resp = self.client.get(links_url)
		self.assertEqual(list_resp.status_code, 200)
		self.assertEqual(list_resp.data[0]["download_count"], 1)

		revoke_url = reverse(
			"document-share-link-detail",
			kwargs={"document_id": doc_id, "link_id": link_id},
		)
		revoke_resp = self.client.delete(revoke_url)
		self.assertEqual(revoke_resp.status_code, 204)

		self.client.force_authenticate(user=None)
		after_revoke = self.client.get(public_url)
		self.assertEqual(after_revoke.status_code, 404)

	def test_create_public_zip_access_and_revoke_affair_share_link(self):
		upload_resp = self.client.post(
			self.url,
			{"files": [SimpleUploadedFile("statuts_dossier.pdf", b"%PDF-1.4 dossier", content_type="application/pdf")]},
			format="multipart",
		)
		self.assertEqual(upload_resp.status_code, 201)

		links_url = reverse("affair-share-links", kwargs={"affair_id": self.affair.pk})
		create_resp = self.client.post(links_url, {"expires_in_days": 7}, format="json")
		self.assertEqual(create_resp.status_code, 201)
		token = create_resp.data["token"]
		link_id = create_resp.data["id"]
		self.assertIn(f"/affairs/share/dossier/{token}/", create_resp.data["share_url"])

		# Accès public ZIP sans authentification
		public_url = reverse("public-affair-share", kwargs={"token": token})
		self.client.force_authenticate(user=None)
		public_resp = self.client.get(public_url)
		self.assertEqual(public_resp.status_code, 200)
		zip_bytes = b"".join(public_resp.streaming_content)
		public_resp.close()

		with zipfile.ZipFile(io.BytesIO(zip_bytes), "r") as zf:
			names = zf.namelist()
			self.assertEqual(len(names), 1)
			self.assertTrue(names[0].endswith(".pdf"))
			self.assertEqual(zf.read(names[0]), b"%PDF-1.4 dossier")

		# Vérifier compteur + révocation
		self.client.force_authenticate(user=self.user)
		list_resp = self.client.get(links_url)
		self.assertEqual(list_resp.status_code, 200)
		self.assertEqual(list_resp.data[0]["download_count"], 1)

		revoke_url = reverse(
			"affair-share-link-detail",
			kwargs={"affair_id": self.affair.pk, "link_id": link_id},
		)
		self.assertEqual(self.client.delete(revoke_url).status_code, 204)

		self.client.force_authenticate(user=None)
		self.assertEqual(self.client.get(public_url).status_code, 404)

	def test_trash_restore_and_permanent_delete_for_affairs_and_documents(self):
		upload_resp = self.client.post(
			self.url,
			{"files": [SimpleUploadedFile("piece_trash.pdf", b"%PDF-1.4 trash", content_type="application/pdf")]},
			format="multipart",
		)
		self.assertEqual(upload_resp.status_code, 201)
		doc_id = upload_resp.data[0]["id"]

		# 1. Soft-delete document -> va dans la corbeille
		doc_url = reverse("document-id", kwargs={"document_id": doc_id})
		del_doc_resp = self.client.delete(doc_url)
		self.assertEqual(del_doc_resp.status_code, 200)
		self.assertEqual(self.client.get(self.url).data["results"], [])

		trash_docs_resp = self.client.get(reverse("document-list") + "?trash=true")
		self.assertEqual(trash_docs_resp.status_code, 200)
		self.assertEqual([d["id"] for d in trash_docs_resp.data["results"]], [str(doc_id)])

		# 2. Restaurer le document
		restore_doc_url = reverse("document-restore", kwargs={"document_id": doc_id})
		self.assertEqual(self.client.post(restore_doc_url).status_code, 200)
		self.assertEqual(len(self.client.get(self.url).data["results"]), 1)

		# 3. Suppression définitive du document
		perm_doc_url = reverse("document-permanent-delete", kwargs={"document_id": doc_id})
		self.assertEqual(self.client.delete(perm_doc_url).status_code, 200)
		self.assertFalse(Document.objects.filter(pk=doc_id).exists())

		# 4. Soft-delete dossier -> va dans la corbeille
		affair_detail_url = reverse("affair-detail", kwargs={"affair_id": self.affair.pk})
		self.assertEqual(self.client.delete(affair_detail_url).status_code, 200)
		self.assertEqual(self.client.get(reverse("affair-list")).data["results"], [])

		trash_affairs_resp = self.client.get(reverse("affair-list") + "?trash=true")
		self.assertEqual(trash_affairs_resp.status_code, 200)
		self.assertEqual([a["id"] for a in trash_affairs_resp.data["results"]], [str(self.affair.pk)])

		# 5. Restaurer le dossier
		restore_affair_url = reverse("affair-restore", kwargs={"affair_id": self.affair.pk})
		self.assertEqual(self.client.post(restore_affair_url).status_code, 200)
		self.assertEqual(len(self.client.get(reverse("affair-list")).data["results"]), 1)

		# 6. Suppression définitive du dossier
		perm_affair_url = reverse("affair-permanent-delete", kwargs={"affair_id": self.affair.pk})
		self.assertEqual(self.client.delete(perm_affair_url).status_code, 200)
		self.assertFalse(Affair.objects.filter(pk=self.affair.pk).exists())

	def test_affair_comments_crud_replies_and_permissions(self):
		upload_resp = self.client.post(
			self.url,
			{"files": [SimpleUploadedFile("note.pdf", b"%PDF-1.4 note", content_type="application/pdf")]},
			format="multipart",
		)
		self.assertEqual(upload_resp.status_code, 201)
		doc_id = upload_resp.data[0]["id"]

		comments_url = reverse("affair-comments", kwargs={"affair_id": self.affair.pk})

		# 1. Commentaire général par le propriétaire
		create_root = self.client.post(
			comments_url,
			{"content": "Merci de vérifier les statuts avant signature."},
			format="json",
		)
		self.assertEqual(create_root.status_code, 201)
		root_id = create_root.data["id"]
		self.assertTrue(create_root.data["can_edit"])
		self.assertTrue(create_root.data["can_delete"])

		# 2. Réponse par un collaborateur (éditeur) liée à un document
		collab_user = CustomUser.objects.create_user(
			username="collab-comment",
			first_name="Awa",
			last_name="Kone",
			password="test-password",
			account_type=CustomUser.AccountType.COLLABORATOR,
		)
		Collaborator.objects.create(main_account=self.user, user=collab_user, role=Collaborator.Roles.EDITOR)

		self.client.force_authenticate(user=collab_user)
		reply_resp = self.client.post(
			comments_url,
			{
				"content": "Relu et validé pour l'annexe.",
				"document": doc_id,
				"parent": root_id,
			},
			format="json",
		)
		self.assertEqual(reply_resp.status_code, 201)
		reply_id = reply_resp.data["id"]
		self.assertEqual(str(reply_resp.data["parent"]), str(root_id))
		self.assertEqual(reply_resp.data["author_name"], "Awa Kone")
		self.assertEqual(reply_resp.data["author_initials"], "AK")

		# 3. Liste chronologique + filtre par document
		list_resp = self.client.get(comments_url)
		self.assertEqual(list_resp.status_code, 200)
		self.assertEqual(len(list_resp.data), 2)

		filtered_resp = self.client.get(comments_url + f"?document={doc_id}")
		self.assertEqual(filtered_resp.status_code, 200)
		self.assertEqual([c["id"] for c in filtered_resp.data], [reply_id])

		# 4. Le collaborateur ne peut pas modifier/supprimer le commentaire du propriétaire
		root_detail_url = reverse("affair-comment-detail", kwargs={"comment_id": root_id})
		self.assertEqual(self.client.patch(root_detail_url, {"content": "Piraté"}, format="json").status_code, 403)
		self.assertEqual(self.client.delete(root_detail_url).status_code, 403)

		# 5. Le collaborateur peut modifier son propre commentaire
		reply_detail_url = reverse("affair-comment-detail", kwargs={"comment_id": reply_id})
		edit_resp = self.client.patch(reply_detail_url, {"content": "Relu et corrigé."}, format="json")
		self.assertEqual(edit_resp.status_code, 200)
		self.assertTrue(edit_resp.data["is_edited"])
		self.assertEqual(edit_resp.data["content"], "Relu et corrigé.")

		# 6. Isolation autre cabinet -> 404
		other_firm = CustomUser.objects.create_user(username="other-firm-comments", password="test-password")
		self.client.force_authenticate(user=other_firm)
		self.assertEqual(self.client.get(comments_url).status_code, 404)
		self.assertEqual(self.client.delete(root_detail_url).status_code, 404)

		# 7. Le propriétaire du cabinet peut supprimer n'importe quel commentaire du dossier
		self.client.force_authenticate(user=self.user)
		self.assertEqual(self.client.delete(reply_detail_url).status_code, 200)
		self.assertFalse(AffairComment.objects.filter(pk=reply_id).exists())

	def test_unread_comments_notification_and_viewer_permissions(self):
		viewer_user = CustomUser.objects.create_user(
			username="viewer-col",
			first_name="Lucie",
			last_name="Bernadette",
			password="test-password",
			account_type=CustomUser.AccountType.COLLABORATOR,
		)
		Collaborator.objects.create(
			main_account=self.user,
			user=viewer_user,
			role=Collaborator.Roles.VIEWER,
		)

		comments_url = reverse("affair-comments", kwargs={"affair_id": self.affair.pk})
		unread_url = reverse("affair-comments-unread", kwargs={"affair_id": self.affair.pk})
		mark_read_url = reverse("affair-comments-mark-read", kwargs={"affair_id": self.affair.pk})

		# 1. Le lecteur peut consulter les dossiers et documents (GET)
		self.client.force_authenticate(user=viewer_user)
		self.assertEqual(self.client.get(reverse("affair-list")).status_code, 200)
		self.assertEqual(self.client.get(self.url).status_code, 200)

		# 2. Le lecteur est bloqué (403) sur toute modification dossier / document / lien de partage
		self.assertEqual(
			self.client.post(
				reverse("affair-list"),
				{"title": "Tentative", "type_affair": "CONTRAT", "client_id": str(self.client_record.pk)},
				format="json",
			).status_code,
			403,
		)
		self.assertEqual(
			self.client.patch(
				reverse("affair-detail", kwargs={"affair_id": self.affair.pk}),
				{"title": "Modifié"},
				format="json",
			).status_code,
			403,
		)
		self.assertEqual(
			self.client.post(
				self.url,
				{"files": [SimpleUploadedFile("test.pdf", b"%PDF-1.4 data", content_type="application/pdf")]},
				format="multipart",
			).status_code,
			403,
		)
		self.assertEqual(
			self.client.post(
				reverse("affair-share-links", kwargs={"affair_id": self.affair.pk}),
				{"expires_in_days": 7},
				format="json",
			).status_code,
			403,
		)

		# 3. Mais le lecteur PEUT laisser, modifier et supprimer son propre commentaire
		viewer_comment = self.client.post(
			comments_url,
			{"content": "Pouvez-vous vérifier la clause 2 ?"},
			format="json",
		)
		self.assertEqual(viewer_comment.status_code, 201)
		self.assertEqual(self.client.get(unread_url).data["unread_count"], 0)

		# 4. Le propriétaire reçoit 1 commentaire non lu (sur /affairs/ et /comments/unread/)
		self.client.force_authenticate(user=self.user)
		affair_list_resp = self.client.get(reverse("affair-list"))
		self.assertEqual(affair_list_resp.data["results"][0]["unread_comments_count"], 1)

		unread_resp = self.client.get(unread_url)
		self.assertEqual(unread_resp.status_code, 200)
		self.assertEqual(unread_resp.data["unread_count"], 1)
		self.assertEqual(unread_resp.data["latest_unread"]["content"], "Pouvez-vous vérifier la clause 2 ?")

		# 5. Marquer comme lu remet le compteur à 0 pour le propriétaire
		mark_resp = self.client.post(mark_read_url)
		self.assertEqual(mark_resp.status_code, 200)
		self.assertEqual(mark_resp.data["unread_count"], 0)
		self.assertEqual(self.client.get(unread_url).data["unread_count"], 0)
		self.assertEqual(self.client.get(reverse("affair-list")).data["results"][0]["unread_comments_count"], 0)


class SecurityAndCleanupTests(APITestCase):
	def setUp(self):
		self.media_directory = tempfile.TemporaryDirectory()
		media_settings = override_settings(MEDIA_ROOT=self.media_directory.name)
		media_settings.enable()
		self.addCleanup(media_settings.disable)
		self.addCleanup(self.media_directory.cleanup)

		self.firm_a = CustomUser.objects.create_user(username="firm-a", password="StrongPassword!1")
		self.firm_b = CustomUser.objects.create_user(username="firm-b", password="StrongPassword!2")

		self.client_a = ClientModel.objects.create(
			type_client="PERSONNE_PHYSIQUE",
			nom="ClientA",
			prenoms="Alice",
			telephone_1="0700000010",
			charge_de_clientele=self.firm_a,
		)
		self.client_b = ClientModel.objects.create(
			type_client="PERSONNE_PHYSIQUE",
			nom="ClientB",
			prenoms="Bob",
			telephone_1="0700000020",
			charge_de_clientele=self.firm_b,
		)
		self.collab_b_user = CustomUser.objects.create_user(
			username="collab-b",
			password="StrongPassword!3",
			account_type=CustomUser.AccountType.COLLABORATOR,
		)
		self.collab_b = Collaborator.objects.create(
			main_account=self.firm_b,
			user=self.collab_b_user,
			role=Collaborator.Roles.EDITOR,
		)
		self.affair_a = Affair.objects.create(
			title="Dossier Cabinet A",
			type_affair="AUTRE",
			firm=self.firm_a,
			client=self.client_a,
		)

	def test_cross_firm_client_and_collaborator_association_blocked(self):
		self.client.force_authenticate(user=self.firm_a)
		resp_client = self.client.post(
			reverse("affair-list"),
			{"title": "IDOR client", "type_affair": "CONTRAT", "client_id": str(self.client_b.pk)},
			format="json",
		)
		self.assertEqual(resp_client.status_code, 400)
		self.assertIn("client_id", resp_client.data)

		resp_collab = self.client.post(
			reverse("affair-list"),
			{
				"title": "IDOR collab",
				"type_affair": "CONTRAT",
				"client_id": str(self.client_a.pk),
				"collaborator_id": str(self.collab_b.pk),
			},
			format="json",
		)
		self.assertEqual(resp_collab.status_code, 400)
		self.assertIn("collaborator_id", resp_collab.data)

		# Patch d'un dossier existant avec client d'un autre cabinet bloqué
		patch_resp = self.client.patch(
			reverse("affair-detail", kwargs={"affair_id": self.affair_a.pk}),
			{"client_id": str(self.client_b.pk)},
			format="json",
		)
		self.assertEqual(patch_resp.status_code, 400)

	def test_cross_firm_isolation_on_documents_comments_and_shares(self):
		self.client.force_authenticate(user=self.firm_a)
		upload_resp = self.client.post(
			reverse("affair-documents", kwargs={"affair_id": self.affair_a.pk}),
			{"files": [SimpleUploadedFile("secret.pdf", b"%PDF-1.4 secret", content_type="application/pdf")]},
			format="multipart",
		)
		self.assertEqual(upload_resp.status_code, 201)
		doc_id = upload_resp.data[0]["id"]

		self.client.force_authenticate(user=self.firm_b)
		self.assertEqual(self.client.get(reverse("affair-detail", kwargs={"affair_id": self.affair_a.pk})).status_code, 404)
		self.assertEqual(self.client.get(reverse("affair-documents", kwargs={"affair_id": self.affair_a.pk})).status_code, 403)
		self.assertEqual(self.client.get(reverse("document-download", kwargs={"document_id": doc_id})).status_code, 404)
		self.assertEqual(self.client.get(reverse("affair-comments", kwargs={"affair_id": self.affair_a.pk})).status_code, 404)
		self.assertEqual(self.client.post(reverse("document-share-links", kwargs={"document_id": doc_id}), {}).status_code, 404)

	def test_file_validation_rejects_oversized_empty_and_bad_extension(self):
		self.client.force_authenticate(user=self.firm_a)
		docs_url = reverse("affair-documents", kwargs={"affair_id": self.affair_a.pk})

		# Extension interdite
		bad_ext = self.client.post(
			docs_url,
			{"files": [SimpleUploadedFile("malware.exe", b"MZ", content_type="application/octet-stream")]},
			format="multipart",
		)
		self.assertEqual(bad_ext.status_code, 400)

		# Fichier vide
		empty_file = self.client.post(
			docs_url,
			{"files": [SimpleUploadedFile("vide.pdf", b"", content_type="application/pdf")]},
			format="multipart",
		)
		self.assertEqual(empty_file.status_code, 400)

		# Fichier > 25 Mo (limite patchée à 50 octets pour tester sans allouer 26 Mo en RAM)
		from unittest.mock import patch
		with patch("affairs.serializers.MAX_DOCUMENT_SIZE_BYTES", 50):
			big_file = SimpleUploadedFile("lourd.pdf", b"%PDF-1.4 " + b"x" * 100, content_type="application/pdf")
			oversized = self.client.post(docs_url, {"files": [big_file]}, format="multipart")
		self.assertEqual(oversized.status_code, 400)

	def test_permanent_delete_removes_physical_file_and_share_excludes_deleted(self):
		self.client.force_authenticate(user=self.firm_a)
		docs_url = reverse("affair-documents", kwargs={"affair_id": self.affair_a.pk})
		upload_resp = self.client.post(
			docs_url,
			{"files": [SimpleUploadedFile("contrat_nettoyage.pdf", b"%PDF-1.4 body", content_type="application/pdf")]},
			format="multipart",
		)
		self.assertEqual(upload_resp.status_code, 201)
		doc = Document.objects.get(pk=upload_resp.data[0]["id"])
		disk_path = doc.file.path
		self.assertTrue(os.path.isfile(disk_path))

		# Créer un lien de partage document + dossier
		doc_share = self.client.post(reverse("document-share-links", kwargs={"document_id": doc.pk}), {"expires_in_days": 7}, format="json")
		self.assertEqual(doc_share.status_code, 201)
		doc_token = doc_share.data["token"]

		affair_share = self.client.post(reverse("affair-share-links", kwargs={"affair_id": self.affair_a.pk}), {"expires_in_days": 7}, format="json")
		self.assertEqual(affair_share.status_code, 201)
		affair_token = affair_share.data["token"]

		# Mettre le document à la corbeille -> les liens publics ne doivent plus le servir
		self.assertEqual(self.client.delete(reverse("document-id", kwargs={"document_id": doc.pk})).status_code, 200)
		self.assertEqual(self.client.get(reverse("public-document-share", kwargs={"token": doc_token})).status_code, 404)
		self.assertEqual(self.client.get(reverse("public-affair-share", kwargs={"token": affair_token})).status_code, 404)

		# Suppression définitive -> supprime le fichier du disque (onCommit exécuté dans captureOnCommitCallbacks)
		with self.captureOnCommitCallbacks(execute=True):
			perm_del = self.client.delete(reverse("document-permanent-delete", kwargs={"document_id": doc.pk}))
		self.assertEqual(perm_del.status_code, 200)
		self.assertFalse(os.path.isfile(disk_path))


class DashboardApiTests(APITestCase):
    def setUp(self):
        self.media_directory = tempfile.TemporaryDirectory()
        media_settings = override_settings(MEDIA_ROOT=self.media_directory.name)
        media_settings.enable()
        self.addCleanup(media_settings.disable)
        self.addCleanup(self.media_directory.cleanup)

        self.firm_a = CustomUser.objects.create_user(username="dash-firm-a", password="pw")
        self.firm_b = CustomUser.objects.create_user(username="dash-firm-b", password="pw")

        self.collab_viewer_user = CustomUser.objects.create_user(
            username="dash-viewer",
            email="dash-viewer@example.com",
            password="pw",
            account_type="collaborator",
        )
        self.collab_viewer = Collaborator.objects.create(
            main_account=self.firm_a,
            user=self.collab_viewer_user,
            role="viewer",
        )

        self.client_a = ClientModel.objects.create(
            type_client="PERSONNE_PHYSIQUE",
            nom="Kouame",
            prenoms="Jean",
            telephone_1="0701020304",
            charge_de_clientele=self.firm_a,
        )
        self.client_b = ClientModel.objects.create(
            type_client="PERSONNE_PHYSIQUE",
            nom="Autre",
            prenoms="Cabinet",
            telephone_1="0705060708",
            charge_de_clientele=self.firm_b,
        )

        self.affair_done = Affair.objects.create(
            title="Dossier Clôturé",
            type_affair="AUTRE",
            firm=self.firm_a,
            client=self.client_a,
            statut="TERMINE",
        )
        self.affair_active = Affair.objects.create(
            title="Dossier En Cours",
            type_affair="AUTRE",
            firm=self.firm_a,
            client=self.client_a,
            statut="EN_COURS",
        )
        self.affair_archived = Affair.objects.create(
            title="Dossier Archivé",
            type_affair="AUTRE",
            firm=self.firm_a,
            client=self.client_a,
            statut="EN_COURS",
            is_archived=True,
        )
        Document.objects.create(
            affair=self.affair_active,
            title="Piece active.pdf",
            file=SimpleUploadedFile("piece_active.pdf", b"%PDF-1.4 ok", content_type="application/pdf"),
            category="IDENTIFICATION",
        )
        Document.objects.create(
            affair=self.affair_done,
            title="Piece cloturee.pdf",
            file=SimpleUploadedFile("piece_cloturee.pdf", b"%PDF-1.4 done", content_type="application/pdf"),
            category="CLOTURE",
        )

    def test_dashboard_stats_returns_firm_metrics(self):
        self.client.force_authenticate(user=self.firm_a)
        resp = self.client.get(reverse("dashboard-stats"))
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.data["total_dossiers"], 3)
        self.assertEqual(resp.data["completed_dossiers"], 1)
        self.assertEqual(resp.data["completed_percentage"], 33)
        self.assertEqual(resp.data["archived_dossiers"], 1)
        self.assertEqual(resp.data["archived_percentage"], 33)
        self.assertEqual(resp.data["active_dossiers"], 1)
        self.assertEqual(resp.data["total_clients"], 1)
        self.assertEqual(resp.data["total_collaborators"], 1)
        self.assertEqual(resp.data["documents_in_progress"], 1)
        self.assertEqual(resp.data["total_documents"], 2)
        self.assertEqual(resp.data["new_dossiers_count"], 3)
        self.assertEqual(resp.data["new_clients_count"], 1)
        self.assertEqual(len(resp.data["monthly_activity"]), 6)
        self.assertEqual(len(resp.data["recent_dossiers"]), 2)
        self.assertEqual(len(resp.data["recent_clients"]), 1)

    def test_deadlines_crud_isolation_and_viewer_restriction(self):
        url = reverse("dashboard-deadlines")
        self.client.force_authenticate(user=self.firm_a)

        create_resp = self.client.post(
            url,
            {
                "title": "Dépôt greffe",
                "due_date": "2026-12-18",
                "due_time": "09:30",
                "priority": "HAUTE",
                "affair_id": str(self.affair_active.id),
            },
            format="json",
        )
        self.assertEqual(create_resp.status_code, 201)
        deadline_id = create_resp.data["id"]
        self.assertEqual(create_resp.data["affair_title"], "Dossier En Cours")

        list_resp = self.client.get(f"{url}?month=2026-12")
        self.assertEqual(list_resp.status_code, 200)
        self.assertEqual(len(list_resp.data), 1)

        detail_url = reverse("dashboard-deadline-detail", kwargs={"deadline_id": deadline_id})
        patch_resp = self.client.patch(detail_url, {"is_completed": True}, format="json")
        self.assertEqual(patch_resp.status_code, 200)
        self.assertTrue(patch_resp.data["is_completed"])

        # Isolation : firm_b ne voit ni ne modifie les deadlines de firm_a
        self.client.force_authenticate(user=self.firm_b)
        self.assertEqual(len(self.client.get(url).data), 0)
        self.assertEqual(self.client.patch(detail_url, {"title": "Piratage"}, format="json").status_code, 404)

        # Lecteur : lecture OK, écriture bloquée (403)
        self.client.force_authenticate(user=self.collab_viewer_user)
        self.assertEqual(self.client.get(url).status_code, 200)
        self.assertEqual(
            self.client.post(url, {"title": "Test", "due_date": "2026-12-20"}, format="json").status_code,
            403,
        )

        # Suppression par firm_a
        self.client.force_authenticate(user=self.firm_a)
        self.assertEqual(self.client.delete(detail_url).status_code, 204)
        self.assertEqual(DashboardDeadline.objects.count(), 0)

    def test_deadlines_create_and_delete_restricted_to_owner_and_admin(self):
        editor_user = CustomUser.objects.create_user(
            username="dash-editor",
            email="dash-editor@example.com",
            password="pw",
            account_type="collaborator",
        )
        Collaborator.objects.create(
            main_account=self.firm_a,
            user=editor_user,
            role="editor",
        )
        admin_user = CustomUser.objects.create_user(
            username="dash-admin",
            email="dash-admin@example.com",
            password="pw",
            account_type="collaborator",
        )
        Collaborator.objects.create(
            main_account=self.firm_a,
            user=admin_user,
            role="admin",
        )

        url = reverse("dashboard-deadlines")

        # Propriétaire : création + suppression OK
        self.client.force_authenticate(user=self.firm_a)
        owner_create = self.client.post(
            url,
            {"title": "Audience propriétaire", "due_date": "2026-12-21"},
            format="json",
        )
        self.assertEqual(owner_create.status_code, 201)
        owner_detail = reverse(
            "dashboard-deadline-detail",
            kwargs={"deadline_id": owner_create.data["id"]},
        )
        self.assertEqual(self.client.delete(owner_detail).status_code, 204)

        # Administrateur : création + édition complète + suppression OK
        self.client.force_authenticate(user=admin_user)
        admin_create = self.client.post(
            url,
            {"title": "Audience admin", "due_date": "2026-12-22"},
            format="json",
        )
        self.assertEqual(admin_create.status_code, 201)
        admin_detail = reverse(
            "dashboard-deadline-detail",
            kwargs={"deadline_id": admin_create.data["id"]},
        )
        self.assertEqual(
            self.client.patch(
                admin_detail,
                {"title": "Audience admin modifiée", "is_completed": True},
                format="json",
            ).status_code,
            200,
        )

        # Éditeur : lecture OK, mais création/modification/bascule/suppression bloquées (403)
        self.client.force_authenticate(user=editor_user)
        self.assertEqual(self.client.get(url).status_code, 200)
        self.assertEqual(
            self.client.post(
                url,
                {"title": "Refus éditeur", "due_date": "2026-12-23"},
                format="json",
            ).status_code,
            403,
        )
        self.assertEqual(
            self.client.patch(admin_detail, {"is_completed": False}, format="json").status_code,
            403,
        )
        self.assertEqual(
            self.client.patch(admin_detail, {"title": "Piratage éditeur"}, format="json").status_code,
            403,
        )
        self.assertEqual(self.client.delete(admin_detail).status_code, 403)

        # Lecteur : lecture OK, écriture/suppression bloquées (403)
        self.client.force_authenticate(user=self.collab_viewer_user)
        self.assertEqual(self.client.get(url).status_code, 200)
        self.assertEqual(
            self.client.post(
                url,
                {"title": "Refus lecteur", "due_date": "2026-12-24"},
                format="json",
            ).status_code,
            403,
        )
        self.assertEqual(
            self.client.patch(admin_detail, {"is_completed": True}, format="json").status_code,
            403,
        )
        self.assertEqual(self.client.delete(admin_detail).status_code, 403)

        # Nettoyage par admin
        self.client.force_authenticate(user=admin_user)
        self.assertEqual(self.client.delete(admin_detail).status_code, 204)
        self.assertEqual(DashboardDeadline.objects.count(), 0)


class ArchiveFoldersApiTests(APITestCase):
    def setUp(self):
        self.media_directory = tempfile.TemporaryDirectory()
        media_settings = override_settings(MEDIA_ROOT=self.media_directory.name)
        media_settings.enable()
        self.addCleanup(media_settings.disable)
        self.addCleanup(self.media_directory.cleanup)

        self.firm = CustomUser.objects.create_user(username="arch-firm", password="pw")
        self.viewer_user = CustomUser.objects.create_user(
            username="arch-viewer",
            email="arch-viewer@example.com",
            password="pw",
            account_type="collaborator",
        )
        Collaborator.objects.create(
            main_account=self.firm,
            user=self.viewer_user,
            role="viewer",
        )
        self.client_rec = ClientModel.objects.create(
            type_client="PERSONNE_PHYSIQUE",
            nom="Traore",
            prenoms="Awa",
            telephone_1="0701112233",
            charge_de_clientele=self.firm,
        )
        self.affair_1 = Affair.objects.create(
            title="Contrat Bail",
            type_affair="AUTRE",
            firm=self.firm,
            client=self.client_rec,
        )
        self.affair_2 = Affair.objects.create(
            title="Statuts SARL",
            type_affair="CONSTITUTION",
            firm=self.firm,
            client=self.client_rec,
        )
        self.affair_3 = Affair.objects.create(
            title="Contentieux Travail",
            type_affair="CONTENTIEUX",
            firm=self.firm,
            client=self.client_rec,
        )

    def test_archive_groups_same_day_dossiers_into_single_date_folder(self):
        self.client.force_authenticate(user=self.firm)

        r1 = self.client.post(reverse("affair-archive", kwargs={"affair_id": self.affair_1.id}))
        r2 = self.client.post(reverse("affair-archive", kwargs={"affair_id": self.affair_2.id}))
        self.assertEqual(r1.status_code, 200)
        self.assertEqual(r2.status_code, 200)
        self.assertEqual(ArchiveFolder.objects.filter(firm=self.firm).count(), 1)

        folders_resp = self.client.get(reverse("archive-folder-list"))
        self.assertEqual(folders_resp.status_code, 200)
        self.assertEqual(len(folders_resp.data), 1)
        self.assertEqual(folders_resp.data[0]["dossiers_count"], 2)

        # Autre date -> crée un 2e grand dossier distinct
        from datetime import date
        other_folder = ArchiveFolder.objects.create(firm=self.firm, archive_date=date(2025, 11, 10))
        self.affair_3.is_archived = True
        self.affair_3.archive_folder = other_folder
        self.affair_3.save(update_fields=["is_archived", "archive_folder"])

        folders_resp_2 = self.client.get(reverse("archive-folder-list"))
        self.assertEqual(len(folders_resp_2.data), 2)

    def test_delete_archive_folder_moves_contained_dossiers_to_trash_and_unarchive_cleans_up(self):
        self.client.force_authenticate(user=self.firm)
        self.client.post(reverse("affair-archive", kwargs={"affair_id": self.affair_1.id}))
        self.client.post(reverse("affair-archive", kwargs={"affair_id": self.affair_2.id}))
        folder = ArchiveFolder.objects.get(firm=self.firm)
        detail_url = reverse("archive-folder-detail", kwargs={"folder_id": folder.id})

        # Un lecteur (viewer) ne peut pas supprimer un grand dossier d'archive
        self.client.force_authenticate(user=self.viewer_user)
        self.assertEqual(self.client.delete(detail_url).status_code, 403)

        # Suppression par le cabinet -> envoie les 2 dossiers à la corbeille
        self.client.force_authenticate(user=self.firm)
        del_resp = self.client.delete(detail_url)
        self.assertEqual(del_resp.status_code, 200)
        self.assertEqual(del_resp.data["moved_count"], 2)
        self.assertFalse(ArchiveFolder.objects.filter(id=folder.id).exists())

        self.affair_1.refresh_from_db()
        self.affair_2.refresh_from_db()
        self.assertTrue(self.affair_1.is_deleted)
        self.assertTrue(self.affair_2.is_deleted)
        self.assertIsNone(self.affair_1.archive_folder_id)

        # Restaurer depuis la corbeille un dossier archivé le rattache à nouveau à un grand dossier
        restore_resp = self.client.post(reverse("affair-restore", kwargs={"affair_id": self.affair_1.id}))
        self.assertEqual(restore_resp.status_code, 200)
        self.affair_1.refresh_from_db()
        self.assertFalse(self.affair_1.is_deleted)
        self.assertTrue(self.affair_1.is_archived)
        self.assertIsNotNone(self.affair_1.archive_folder_id)

        # Désarchiver le dernier dossier d'un grand dossier supprime automatiquement le grand dossier vide
        folder_id = self.affair_1.archive_folder_id
        unarch_resp = self.client.delete(reverse("affair-archive", kwargs={"affair_id": self.affair_1.id}))
        self.assertEqual(unarch_resp.status_code, 200)
        self.assertFalse(ArchiveFolder.objects.filter(id=folder_id).exists())


class AffairInitialDocumentTests(APITestCase):
    def setUp(self):
        self.media_directory = tempfile.TemporaryDirectory()
        media_settings = override_settings(MEDIA_ROOT=self.media_directory.name)
        media_settings.enable()
        self.addCleanup(media_settings.disable)
        self.addCleanup(self.media_directory.cleanup)

        self.firm = CustomUser.objects.create_user(username="init-doc-firm", password="pw")
        self.client_record = ClientModel.objects.create(
            type_client="PERSONNE_PHYSIQUE",
            nom="Bamba",
            prenoms="Awa",
            telephone_1="0701020309",
            charge_de_clientele=self.firm,
        )

    def test_create_dossier_requires_client_and_initial_document(self):
        self.client.force_authenticate(user=self.firm)
        url = reverse("affair-list")

        # Sans client_id -> 400
        no_client = self.client.post(
            url,
            {
                "title": "Dossier sans client",
                "type_affair": "CONSTITUTION",
                "initial_document": SimpleUploadedFile("fiche.pdf", b"%PDF-1.4 ok", content_type="application/pdf"),
            },
            format="multipart",
        )
        self.assertEqual(no_client.status_code, 400)
        self.assertIn("client_id", no_client.data)
        self.assertEqual(Affair.objects.count(), 0)

        # Sans document de départ -> 400
        no_doc = self.client.post(
            url,
            {
                "title": "Dossier sans fiche",
                "type_affair": "CONSTITUTION",
                "client_id": str(self.client_record.pk),
            },
            format="multipart",
        )
        self.assertEqual(no_doc.status_code, 400)
        self.assertIn("initial_document", no_doc.data)
        self.assertEqual(Affair.objects.count(), 0)

        # Extension interdite -> 400
        bad_ext = self.client.post(
            url,
            {
                "title": "Dossier mauvais format",
                "type_affair": "CONSTITUTION",
                "client_id": str(self.client_record.pk),
                "initial_document": SimpleUploadedFile("virus.exe", b"MZ", content_type="application/octet-stream"),
            },
            format="multipart",
        )
        self.assertEqual(bad_ext.status_code, 400)
        self.assertIn("initial_document", bad_ext.data)
        self.assertEqual(Affair.objects.count(), 0)

    def test_create_dossier_with_initial_document_sets_10_percent_and_progresses(self):
        self.client.force_authenticate(user=self.firm)
        url = reverse("affair-list")

        # Sans titre explicite -> défaut "Fiche de renseignement", progression 10%
        resp = self.client.post(
            url,
            {
                "title": "Dossier SARL Awa",
                "type_affair": "CONSTITUTION",
                "client_id": str(self.client_record.pk),
                "initial_document": SimpleUploadedFile("fiche.pdf", b"%PDF-1.4 init", content_type="application/pdf"),
            },
            format="multipart",
        )
        self.assertEqual(resp.status_code, 201)
        self.assertEqual(resp.data["progression"], 10)
        self.assertEqual(resp.data["documents_count"], 1)

        affair = Affair.objects.get(pk=resp.data["id"])
        doc = Document.objects.get(affair=affair)
        self.assertEqual(doc.title, "Fiche de renseignement")
        self.assertEqual(doc.category, SiraCategory.FICHE_RENSEIGNEMENT)
        self.assertEqual(doc.relation, Document.Relation.INITIAL)

        history = SiraFolderHistory.objects.filter(affair_id=affair.id)
        self.assertEqual(history.count(), 1)
        self.assertEqual(history.first().action_type, "CREATION_DOSSIER")
        self.assertEqual(history.first().new_progression, 10)

        # Ajout d'un document IDENTIFICATION -> passe à 45%
        up_resp = self.client.post(
            reverse("affair-documents", kwargs={"affair_id": affair.id}),
            {
                "files": [SimpleUploadedFile("cni.pdf", b"%PDF-1.4 cni", content_type="application/pdf")],
                "category": SiraCategory.IDENTIFICATION,
            },
            format="multipart",
        )
        self.assertEqual(up_resp.status_code, 201)
        affair.refresh_from_db()
        self.assertEqual(affair.progression, 45)

        # Avec titre personnalisé -> sauvegarde le titre fourni et garde 10%
        custom_resp = self.client.post(
            url,
            {
                "title": "Dossier personnalisé",
                "type_affair": "CONTRAT",
                "client_id": str(self.client_record.pk),
                "initial_document": SimpleUploadedFile("fiche2.pdf", b"%PDF-1.4 custom", content_type="application/pdf"),
                "initial_document_title": "Fiche client VIP",
            },
            format="multipart",
        )
        self.assertEqual(custom_resp.status_code, 201)
        self.assertEqual(custom_resp.data["progression"], 10)
        doc2 = Document.objects.get(affair_id=custom_resp.data["id"])
        self.assertEqual(doc2.title, "Fiche client VIP")
