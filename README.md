# KC SMS TRANSFERT
1. Mete tout fichye sa yo (ak dosye .github) nan yon repo GitHub prive.
2. Onglet Actions > Build APK > Artifacts: telechaje APK a.
3. Enstale l. Si Android bloke pèmisyon SMS: Paramèt > Aplikasyon > KC SMS TRANSFERT > ⋮ > Allow restricted settings.

Webhook la resevwa POST JSON: {id, sender, message, received_at}, ak header X-KC-Secret.
Sèvè a dwe verifye kle a epi refize yon `id` li deja wè.
