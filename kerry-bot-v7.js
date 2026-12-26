// ===== KERRY BOT V7 ✅ RECHAJ NATCASH OTOMATIK AK TRANSCODE (SMS) — 2026-12-26 =====
// ============================================================
// telegram-bot — Kerry Topup (ETAP 2)
// Menu, pwodwi, ID + PIN, balans, kòmand, tèks lib (IA), achte, moun reyèl.
// Secrets: TELEGRAM_BOT_TOKEN, GROQ_API_KEY. Verify JWT = OFF.
// ============================================================
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SITE = 'https://kerrytopup.com';
const PER_PAGE = 20;
const CARDS_PER_PAGE = 8;
const WA_LINK = 'https://wa.me/50938347487?text=bonjour%20kerry';
const MAX_PIN_FAIL = 5;
const LOCK_MIN = 15;

/* ------------------------------ tèks (4 lang) ------------------------------ */
const T = {
  ht: {
    hello: '👋 Bonjou, byenvini nan <b>Kerry Topup</b>!\nEkri sa w bezwen, oswa chwazi yon bouton:',
    welcome: '💚 <b>Byenveni lakay Kerry Topup</b>\n<i>Top-up Free Fire, kat kado ak plis ankò — rapid epi sekirize.</i>\n\n⚡ Livrezon rapid\n🔒 Peman sekirize\n🇭🇹 Sèvis an Kreyòl',
    connBtn: '🔑 Konekte nan kont mwen',
    outBtn: '🚪 Dekonekte',
    outDone: '🚪 <b>Ou dekonekte.</b>\nM bliye kont lan sou telefòn sa a.\n\nPou w konekte ankò, voye <b>ID kont ou</b> (8 chif).',
    hello_named: '👋 Bonjou <b>{n}</b>\n💰 Balans ou : <b>{b}</b>',
    products: '🛍️ Achte yon pwodwi',
    balance: '💰 Balans',
    orders: '📦 Kòmand mwen',
    recharge: '➕ Rechaj',
    help: '🆘 SOS — Pale ak yon moun (urgent)',
    lang: '🌐 Lang',
    settings: '⚙️ Paramètres',
    setTitle: '⚙️ <b>Paramètres</b>',
    myAcct: '👤 Kont mwen',
    acctInfo: '👤 <b>Kont ou</b>\n\nNon : <b>{n}</b>\nID kont : <code>{id}</code>',
    human: '🙋 Yon moun',
    pickProduct: '🛍️ <b>Pwodwi nou yo</b>\nChwazi yon pwodwi:',
    pickVariant: 'Chwazi opsyon an 👇',
    options: 'Opsyon ki disponib yo:',
    buy: '🛒 Achte sou kerrytopup.com',
    back: '⬅️ Retounen',
    menu: '🏠 Menu',
    next: '➡️',
    prev: '⬅️',
    noProducts: 'Pa gen pwodwi pou kounya.',
    noVariants: 'Opsyon yo ap vini talè.',
    helpTxt: '🆘 <b>Èd</b>\nEkri kesyon w la, oswa itilize bouton yo. Si w bezwen yon moun, peze 🙋.',
    pickLang: '🌐 Chwazi lang ou:',
    langSet: '✅ Lang chanje.',
    err: '⚠️ Gen yon ti pwoblèm. Eseye ankò.',
    askId: '🔑 <b>Konekte</b> · Etap 1/2\nEkri <b>ID Kerry Topup ou</b> (8 chif).\n📍 Ou jwenn li nan pwofil ou sou sit la.',
    idBad: '❌ Mwen pa jwenn ID sa a. Verifye l epi ekri l ankò (8 chif).',
    idOk: '✅ Mwen jwenn ou, <b>{n}</b>!',
    askPin: '🔐 <b>PIN ou</b> · Etap 2/2\nEkri PIN 4 chif ou.\nMesaj la ap efase otomatikman.',
    pinWrong: '❌ <b>PIN la pa bon</b>\nOu rete {n} eseye.',
    pinLocked: '⛔ Twòp move PIN. Eseye ankò nan {m} minit.',
    noPin: '⚠️ Ou poko gen PIN. Ale sou kerrytopup.com pou kreye l.',
    balanceIs: '💰 Balans ou: <b>{b}</b>',
    ordersTitle: '📦 <b>Kòmand mwen yo</b>\n',
    noOrders: 'Ou poko gen kòmand.',
    needId: 'Anvan, mwen bezwen konnen ki moun ou ye.',
    productPick: '💎 <b>{p}</b> — {v}\n💰 Pri: <b>{pr}</b>',
    askPlayer: 'Voye <b>ID jwè</b> a:',
    askServer: 'Voye <b>ID sèvè</b> a:',
    playerOk: '✅ Jwè: <b>{n}</b>',
    playerBad: '❌ Mwen pa ka verifye ID sa a. Verifye l epi eseye ankò.',
    askField: 'Ekri: <b>{f}</b>',
    askAmount: 'Ki montan ou vle (an $)? Ant {a} ak {b}.',
    amountBad: '❌ Montan an dwe ant {a} ak {b} $.',
    confirmQ: '<i>Tout bon? Peze pou konfime.</i>',
    yes: '✅ Konfime',
    no: '❌ Anile',
    cancelled: 'Dakò, mwen anile.',
    total: '💰 Total: <b>{p}</b>',
    insufficient: '⚠️ <b>Balans ou pa sifi</b>\n━━━━━━━━━━━━\n💰 Ou gen : <b>{h}</b>\n🛒 Ou bezwen : <b>{n}</b>',
    orderOk: '✅ <b>Kòmand reyisi!</b>\n{p} — {v}',
    orderPending: '✅ <b>Kòmand resevwa</b> #{n}\n⏳ An kou. M ap ba w nouvèl lè l fini.',
    newBal: '💰 Nouvo balans: <b>{b}</b>',
    pinCode: '🔑 Kòd ou: <code>{c}</code>',
    orderFail: '⚠️ Kòmand lan pa pase. Verifye balans ou, oswa eseye ankò pita.',
    notOnBot: 'Pwodwi sa a pa disponib sou bot la ankò. Achte l sou sit la.',
    rechargeTxt: '➕ <b>Rechaj wallet</b>\nPou rechaje, ale sou kerrytopup.com → Wallet. Rechaj nan bot la ap vini talè.',
    humanOk: '🙋 Dakò. Mwen voye demann ou bay ekip la. Yon moun ap reponn ou.',
    notSure: '🤔 Mwen pa byen konprann. Ou ka esplike yon lòt fason, oswa chwazi yon bouton:',
    notify_done: '✅ <b>Kòmand fini</b>\n💎 {p} {v}\n🆔 <code>{n}</code>',
    notify_cancel: '🔔 <b>Kòmand</b> <code>{n}</code>\n{s}',
    st_en_cours: '⏳ An kou',
    st_terminee: '✅ Fini',
    st_annulee: '❌ Anile',
    st_remboursee: '↩️ Ranbouse',
    st_echouee: '❌ Echwe',
    tut:'🎬 Tutoryèl',
    rwBtn:'🏆 Free Fire Reward',
    rwTitle:'🏆 <b>Free Fire Reward</b>\nAche epi jwenn rekonpans gratis!\n',
    rwNone:'Pa gen pwogram rekonpans pou kounya.',
    rwLeft:'{n} acha ki rete',
    rwReady:'✅ Ou rive! Ou ka mande rekonpans ou.',
    rwAsk:'🎁 Mande',
    rwMine:'🎁 Rekonpans mwen',
    rwMineTitle:'🎁 <b>Rekonpans mwen</b>\n',
    rwMineNone:'Ou poko gen rekonpans disponib.',
    rwWait:'⏳ {n} demann ap tann (admin ap voye kòd la).',
    rwSent:'✅ Demann voye! Admin lan ap voye kòd rekonpans ou a talè.',
    rwNotYet:'Ou poko rive nan objektif la.',
    rwCode:'🔑 Kòd',
    tutTitle:'🎬 <b>Tutoryèl</b>\n👆 Peze kesyon ou vle wè repons lan.',
    tutNone:'Pa gen tutoryèl pou kounya.',
    waBtn:'💬 WhatsApp · 38347487',
    waTxt:'📱 Ou ka ekri nou sou WhatsApp tou:',
    nextP:'Pwochen',
    viewBtn:'👁️ Voir',
    wait:'⏳ Ap trete kòmand ou...',
    succTitle: '✅ <b>Kòmand lan pase!</b>',
    succDesc:'Kòmand ou resevwa avèk siksè.\nMèsi dèske w chwazi <b>Kerry Topup Official</b>, pwofite byen nan acha ou yo 🤗🛒💎',
    pendNote:'M ap ba w nouvèl lè l fini.',
    reorder:'🔁 Kòmande ankò',
    lblAcct:'Non kont', 
    rcInfo:'➕ <b>Rechaj wallet</b>\n\nVoye lajan an sou:\n📱 Nimewo: <code>{num}</code>\n👤 Non: <b>{name}</b>\n\n🔖 Mete referans sa a nan nòt peman an (peze pou kopye):\n<code>{ref}</code>\n\nLè w fin voye l, peze bouton an:',
    rcSent:'✅ Mwen voye lajan an',
    rcAmount:'Ki <b>montan</b> ou voye (HTG)?',
    rcAmountBad:'❌ Ekri yon montan ki valid (egzanp 500).',
    rcTxn:'Ekri <b>ID tranzaksyon</b> an (14 karaktè oswa plis):',
    rcTxnBad:'❌ ID tranzaksyon an twò kout (14 karaktè minimòm).',
    rcTxnUsed:'❌ ID tranzaksyon sa a deja itilize.',
    rcPhoto:'📸 Kounya voye <b>foto resi a</b>.',
    rcPhotoBad:'Mwen bezwen yon foto resi a (pa yon tèks).',
    rcReceiptUsed:'❌ Foto sa a deja itilize.',
    rcDone: '✅ <b>Rechaj resevwa</b>\n━━━━━━━━━━━━\n💰 Montan : <b>{a}</b>\n🔖 Referans : <code>{r}</code>\n⏳ Estati : <b>Ap verifye</b>\n━━━━━━━━━━━━\nM ap ba w nouvèl lè wallet ou kredite.',
    rcFail:'⚠️ Demann lan pa sove. Eseye ankò pita.',
    rcApproved: '✅ <b>Rechaj ou apwouve</b>\n━━━━━━━━━━━━\n💰 <b>+{a}</b>\n👛 Balans : <b>{b}</b>',
    rcRejected:'🔔 <b>Rechaj ou pa apwouve</b>\n🔖 {r}\nKontakte nou si w panse se yon erè.',
    siteBtn: '🛒 Sit la',
    rwShort: '🏆 Rekonpans',
    reorderLast: '🔄 Rachte dènye a',
    lblPlayer: 'ID jwè',
    lblTotal: 'Total',
    paid: '💰 Peye : <b>{p}</b>',
    balL: '👛 Balans : <b>{b}</b>',
    thanks: 'Mèsi pou konfyans ou 💚',
    rechargeNow: '➕ Rechaje kounya',
    newProduct: '🆕 <b>Nouvo pwodwi disponib!</b>',
    bonusTitle: '🎁 <b>Ou resevwa yon bonus!</b>',
    moneyTitle: '💰 <b>Ou resevwa kòb!</b>',
    rewardReady: '🏆 <b>Rekonpans ou prèt!</b>',
    openBtn: '🔗 Louvri',
    buyNow: '🛍️ Achte kounya',
    askPinBuy: '🔐 <b>PIN ou</b>\nEkri PIN 4 chif ou pou konfime acha a.\nMesaj la ap efase otomatikman.',
  },

  fr: {
    hello: '👋 Bonjour, bienvenue chez <b>Kerry Topup</b> !\nÉcrivez ce qu’il vous faut, ou choisissez un bouton :',
    welcome: '💚 <b>Bienvenue chez Kerry Topup</b>\n<i>Recharges Free Fire, cartes cadeaux et plus — rapide et sécurisé.</i>\n\n⚡ Livraison rapide\n🔒 Paiement sécurisé\n🇭🇹 Service en créole',
    connBtn: '🔑 Me connecter',
    outBtn: '🚪 Se déconnecter',
    outDone: '🚪 <b>Vous êtes déconnecté.</b>\nJ’ai oublié le compte sur ce téléphone.\n\nPour vous reconnecter, envoyez votre <b>ID de compte</b> (8 chiffres).',
    hello_named: '👋 Bonjour <b>{n}</b>\n💰 Votre solde : <b>{b}</b>',
    products: '🛍️ Acheter un produit',
    balance: '💰 Solde',
    orders: '📦 Mes commandes',
    recharge: '➕ Recharge',
    help: '🆘 SOS — Parler à une personne (urgent)',
    lang: '🌐 Langue',
    settings: '⚙️ Paramètres',
    setTitle: '⚙️ <b>Paramètres</b>',
    myAcct: '👤 Mon compte',
    acctInfo: '👤 <b>Votre compte</b>\n\nNom : <b>{n}</b>\nID du compte : <code>{id}</code>',
    human: '🙋 Une personne',
    pickProduct: '🛍️ <b>Nos produits</b>\nChoisissez un produit :',
    pickVariant: 'Choisissez l’option 👇',
    options: 'Options disponibles :',
    buy: '🛒 Acheter sur kerrytopup.com',
    back: '⬅️ Retour',
    menu: '🏠 Menu',
    next: '➡️',
    prev: '⬅️',
    noProducts: 'Aucun produit pour le moment.',
    noVariants: 'Les options arrivent bientôt.',
    helpTxt: '🆘 <b>Aide</b>\nÉcrivez votre question, ou utilisez les boutons. Pour parler à une personne, appuyez sur 🙋.',
    pickLang: '🌐 Choisissez votre langue :',
    langSet: '✅ Langue modifiée.',
    err: '⚠️ Un petit problème est survenu. Réessayez.',
    askId: '🔑 <b>Connexion</b> · Étape 1/2\nÉcrivez votre <b>ID Kerry Topup</b> (8 chiffres).\n📍 Vous le trouvez dans votre profil sur le site.',
    idBad: '❌ Je ne trouve pas cet ID. Vérifiez-le et réécrivez-le (8 chiffres).',
    idOk: '✅ Je vous ai trouvé, <b>{n}</b> !',
    askPin: '🔐 <b>Votre PIN</b> · Étape 2/2\nÉcrivez votre PIN à 4 chiffres.\nLe message sera effacé automatiquement.',
    pinWrong: '❌ <b>PIN incorrect</b>\nIl vous reste {n} essai(s).',
    pinLocked: '⛔ Trop de mauvais PIN. Réessayez dans {m} minutes.',
    noPin: '⚠️ Vous n’avez pas encore de PIN. Allez sur kerrytopup.com pour en créer un.',
    balanceIs: '💰 Votre solde : <b>{b}</b>',
    ordersTitle: '📦 <b>Mes commandes</b>\n',
    noOrders: 'Vous n’avez pas encore de commande.',
    needId: 'D’abord, j’ai besoin de savoir qui vous êtes.',
    productPick: '💎 <b>{p}</b> — {v}\n💰 Prix : <b>{pr}</b>',
    askPlayer: 'Envoyez l’<b>ID du joueur</b> :',
    askServer: 'Envoyez l’<b>ID du serveur</b> :',
    playerOk: '✅ Joueur : <b>{n}</b>',
    playerBad: '❌ Je ne peux pas vérifier cet ID. Vérifiez-le et réessayez.',
    askField: 'Écrivez : <b>{f}</b>',
    askAmount: 'Quel montant voulez-vous (en $) ? Entre {a} et {b}.',
    amountBad: '❌ Le montant doit être entre {a} et {b} $.',
    confirmQ: '<i>Tout est bon ? Appuyez pour confirmer.</i>',
    yes: '✅ Confirmer',
    no: '❌ Annuler',
    cancelled: 'D’accord, j’annule.',
    total: '💰 Total : <b>{p}</b>',
    insufficient: '⚠️ <b>Solde insuffisant</b>\n━━━━━━━━━━━━\n💰 Vous avez : <b>{h}</b>\n🛒 Il faut : <b>{n}</b>',
    orderOk: '✅ <b>Commande réussie !</b>\n{p} — {v}',
    orderPending: '✅ <b>Commande reçue</b> #{n}\n⏳ En cours. Je vous préviens dès qu’elle est terminée.',
    newBal: '💰 Nouveau solde : <b>{b}</b>',
    pinCode: '🔑 Votre code : <code>{c}</code>',
    orderFail: '⚠️ La commande n’a pas abouti. Vérifiez votre solde, ou réessayez plus tard.',
    notOnBot: 'Ce produit n’est pas encore disponible sur le bot. Achetez-le sur le site.',
    rechargeTxt: '➕ <b>Recharge du wallet</b>\nPour recharger, allez sur kerrytopup.com → Wallet. La recharge via le bot arrive bientôt.',
    humanOk: '🙋 D’accord. J’ai transmis votre demande à l’équipe. Une personne vous répondra.',
    notSure: '🤔 Je n’ai pas bien compris. Vous pouvez reformuler, ou choisir un bouton :',
    notify_done: '✅ <b>Commande terminée</b>\n💎 {p} {v}\n🆔 <code>{n}</code>',
    notify_cancel: '🔔 <b>Commande</b> <code>{n}</code>\n{s}',
    st_en_cours: '⏳ En cours',
    st_terminee: '✅ Terminée',
    st_annulee: '❌ Annulée',
    st_remboursee: '↩️ Remboursée',
    st_echouee: '❌ Échouée',
    tut:'🎬 Tutoriel',
    rwBtn:'🏆 Free Fire Reward',
    rwTitle:'🏆 <b>Free Fire Reward</b>\nAchetez et gagnez des récompenses gratuites !\n',
    rwNone:'Aucun programme de récompense pour le moment.',
    rwLeft:'{n} achat(s) restant(s)',
    rwReady:'✅ Objectif atteint ! Vous pouvez demander votre récompense.',
    rwAsk:'🎁 Demander',
    rwMine:'🎁 Mes récompenses',
    rwMineTitle:'🎁 <b>Mes récompenses</b>\n',
    rwMineNone:'Vous n\'avez pas encore de récompense disponible.',
    rwWait:'⏳ {n} demande(s) en attente (l\'admin enverra le code).',
    rwSent:'✅ Demande envoyée ! L\'admin vous enverra bientôt votre code.',
    rwNotYet:'Vous n\'avez pas encore atteint l\'objectif.',
    rwCode:'🔑 Code',
    tutTitle:'🎬 <b>Tutoriel</b>\n👆 Touchez la question dont vous voulez voir la réponse.',
    tutNone:'Aucun tutoriel pour le moment.',
    waBtn:'💬 WhatsApp · 38347487',
    waTxt:'📱 Vous pouvez aussi nous écrire sur WhatsApp :',
    nextP:'Suivant',
    viewBtn:'👁️ Voir',
    wait:'⏳ Traitement de votre commande...',
    succTitle: '✅ <b>Commande effectuée !</b>',
    succDesc:'Votre commande a été reçue avec succès.\nMerci d’avoir choisi <b>Kerry Topup Official</b>, profitez bien de vos achats 🤗🛒💎',
    pendNote:'Je vous préviens dès qu’elle est terminée.',
    reorder:'🔁 Commander à nouveau',
    lblAcct:'Nom du compte',
    rcInfo:'➕ <b>Recharge du wallet</b>\n\nEnvoyez l’argent au :\n📱 Numéro : <code>{num}</code>\n👤 Nom : <b>{name}</b>\n\n🔖 Mettez cette référence dans la note du paiement (touchez pour copier) :\n<code>{ref}</code>\n\nUne fois envoyé, appuyez sur le bouton :',
    rcSent:'✅ J’ai envoyé l’argent',
    rcAmount:'Quel <b>montant</b> avez-vous envoyé (HTG) ?',
    rcAmountBad:'❌ Écrivez un montant valide (ex. 500).',
    rcTxn:'Écrivez l’<b>ID de transaction</b> (14 caractères ou plus) :',
    rcTxnBad:'❌ L’ID de transaction est trop court (14 caractères minimum).',
    rcTxnUsed:'❌ Cet ID de transaction a déjà été utilisé.',
    rcPhoto:'📸 Envoyez maintenant la <b>photo du reçu</b>.',
    rcPhotoBad:'J’ai besoin d’une photo du reçu (pas un texte).',
    rcReceiptUsed:'❌ Cette photo a déjà été utilisée.',
    rcDone: '✅ <b>Recharge reçue</b>\n━━━━━━━━━━━━\n💰 Montant : <b>{a}</b>\n🔖 Référence : <code>{r}</code>\n⏳ Statut : <b>En vérification</b>\n━━━━━━━━━━━━\nNous vous informerons dès que votre wallet sera crédité.',
    rcFail:'⚠️ La demande n’a pas été enregistrée. Réessayez plus tard.',
    rcApproved: '✅ <b>Recharge approuvée</b>\n━━━━━━━━━━━━\n💰 <b>+{a}</b>\n👛 Solde : <b>{b}</b>',
    rcRejected:'🔔 <b>Recharge non approuvée</b>\n🔖 {r}\nContactez-nous si vous pensez que c’est une erreur.',
    siteBtn: '🛒 Le site',
    rwShort: '🏆 Récompenses',
    reorderLast: '🔄 Racheter la dernière',
    lblPlayer: 'ID joueur',
    lblTotal: 'Total',
    paid: '💰 Payé : <b>{p}</b>',
    balL: '👛 Solde : <b>{b}</b>',
    thanks: 'Merci pour votre confiance 💚',
    rechargeNow: '➕ Recharger maintenant',
    newProduct: '🆕 <b>Nouveau produit disponible !</b>',
    bonusTitle: '🎁 <b>Vous avez reçu un bonus !</b>',
    moneyTitle: '💰 <b>Vous avez reçu de l’argent !</b>',
    rewardReady: '🏆 <b>Votre récompense est prête !</b>',
    openBtn: '🔗 Ouvrir',
    buyNow: '🛍️ Acheter maintenant',
    askPinBuy: '🔐 <b>Votre PIN</b>\nÉcrivez votre PIN à 4 chiffres pour confirmer l’achat.\nLe message sera effacé automatiquement.',
  },

  en: {
    hello: '👋 Hello, welcome to <b>Kerry Topup</b>!\nWrite what you need, or choose a button:',
    welcome: '💚 <b>Welcome to Kerry Topup</b>\n<i>Free Fire top-ups, gift cards and more — fast and secure.</i>\n\n⚡ Fast delivery\n🔒 Secure payment\n🇭🇹 Service in Creole',
    connBtn: '🔑 Log in to my account',
    outBtn: '🚪 Log out',
    outDone: '🚪 <b>You are logged out.</b>\nI forgot the account on this phone.\n\nTo log in again, send your <b>account ID</b> (8 digits).',
    hello_named: '👋 Hello <b>{n}</b>\n💰 Your balance: <b>{b}</b>',
    products: '🛍️ Buy a product',
    balance: '💰 Balance',
    orders: '📦 My orders',
    recharge: '➕ Top up',
    help: '🆘 SOS — Talk to a person (urgent)',
    lang: '🌐 Language',
    settings: '⚙️ Settings',
    setTitle: '⚙️ <b>Settings</b>',
    myAcct: '👤 My account',
    acctInfo: '👤 <b>Your account</b>\n\nName: <b>{n}</b>\nAccount ID: <code>{id}</code>',
    human: '🙋 A person',
    pickProduct: '🛍️ <b>Our products</b>\nChoose a product:',
    pickVariant: 'Choose the option 👇',
    options: 'Available options:',
    buy: '🛒 Buy on kerrytopup.com',
    back: '⬅️ Back',
    menu: '🏠 Menu',
    next: '➡️',
    prev: '⬅️',
    noProducts: 'No products right now.',
    noVariants: 'Options are coming soon.',
    helpTxt: '🆘 <b>Help</b>\nWrite your question, or use the buttons. To talk to a person, press 🙋.',
    pickLang: '🌐 Choose your language:',
    langSet: '✅ Language changed.',
    err: '⚠️ Something went wrong. Please try again.',
    askId: '🔑 <b>Log in</b> · Step 1/2\nSend your <b>Kerry Topup ID</b> (8 digits).\n📍 You can find it in your profile on the site.',
    idBad: '❌ I can’t find that ID. Check it and write it again (8 digits).',
    idOk: '✅ Found you, <b>{n}</b>!',
    askPin: '🔐 <b>Your PIN</b> · Step 2/2\nSend your 4-digit PIN.\nThe message will be deleted automatically.',
    pinWrong: '❌ <b>Wrong PIN</b>\n{n} attempt(s) left.',
    pinLocked: '⛔ Too many wrong PINs. Try again in {m} minutes.',
    noPin: '⚠️ You don’t have a PIN yet. Go to kerrytopup.com to create one.',
    balanceIs: '💰 Your balance: <b>{b}</b>',
    ordersTitle: '📦 <b>My orders</b>\n',
    noOrders: 'You have no orders yet.',
    needId: 'First, I need to know who you are.',
    productPick: '💎 <b>{p}</b> — {v}\n💰 Price: <b>{pr}</b>',
    askPlayer: 'Send the <b>player ID</b>:',
    askServer: 'Send the <b>server ID</b>:',
    playerOk: '✅ Player: <b>{n}</b>',
    playerBad: '❌ I can’t verify that ID. Check it and try again.',
    askField: 'Write: <b>{f}</b>',
    askAmount: 'What amount do you want (in $)? Between {a} and {b}.',
    amountBad: '❌ The amount must be between {a} and {b} $.',
    confirmQ: '<i>All good? Tap to confirm.</i>',
    yes: '✅ Confirm',
    no: '❌ Cancel',
    cancelled: 'OK, cancelled.',
    total: '💰 Total: <b>{p}</b>',
    insufficient: '⚠️ <b>Insufficient balance</b>\n━━━━━━━━━━━━\n💰 You have: <b>{h}</b>\n🛒 You need: <b>{n}</b>',
    orderOk: '✅ <b>Order successful!</b>\n{p} — {v}',
    orderPending: '✅ <b>Order received</b> #{n}\n⏳ In progress. I will tell you when it is done.',
    newBal: '💰 New balance: <b>{b}</b>',
    pinCode: '🔑 Your code: <code>{c}</code>',
    orderFail: '⚠️ The order did not go through. Check your balance, or try again later.',
    notOnBot: 'This product is not available on the bot yet. Buy it on the website.',
    rechargeTxt: '➕ <b>Wallet top-up</b>\nTo top up, go to kerrytopup.com → Wallet. Top-up through the bot is coming soon.',
    humanOk: '🙋 OK. I sent your request to the team. A person will reply to you.',
    notSure: '🤔 I didn’t quite understand. You can rephrase, or choose a button:',
    notify_done: '✅ <b>Order completed</b>\n💎 {p} {v}\n🆔 <code>{n}</code>',
    notify_cancel: '🔔 <b>Order</b> <code>{n}</code>\n{s}',
    st_en_cours: '⏳ In progress',
    st_terminee: '✅ Completed',
    st_annulee: '❌ Cancelled',
    st_remboursee: '↩️ Refunded',
    st_echouee: '❌ Failed',
    tut:'🎬 Tutorials',
    rwBtn:'🏆 Free Fire Reward',
    rwTitle:'🏆 <b>Free Fire Reward</b>\nBuy and earn free rewards!\n',
    rwNone:'No reward programs right now.',
    rwLeft:'{n} purchase(s) left',
    rwReady:'✅ Goal reached! You can claim your reward.',
    rwAsk:'🎁 Claim',
    rwMine:'🎁 My rewards',
    rwMineTitle:'🎁 <b>My rewards</b>\n',
    rwMineNone:'You have no reward available yet.',
    rwWait:'⏳ {n} request(s) pending (admin will send the code).',
    rwSent:'✅ Request sent! The admin will send your reward code shortly.',
    rwNotYet:'You haven\'t reached the goal yet.',
    rwCode:'🔑 Code',
    tutTitle:'🎬 <b>Tutorials</b>\n👆 Tap the question you want to see the answer to.',
    tutNone:'No tutorials yet.',
    waBtn:'💬 WhatsApp · 38347487',
    waTxt:'📱 You can also message us on WhatsApp:',
    nextP:'Next',
    viewBtn:'👁️ View',
    wait:'⏳ Processing your order...',
    succTitle: '✅ <b>Order placed!</b>',
    succDesc:'Your order has been received successfully.\nThank you for choosing <b>Kerry Topup Official</b>, enjoy your purchases 🤗🛒💎',
    pendNote:'I will tell you when it is done.',
    reorder:'🔁 Order again',
    lblAcct:'Account name',
    rcInfo:'➕ <b>Wallet top-up</b>\n\nSend the money to:\n📱 Number: <code>{num}</code>\n👤 Name: <b>{name}</b>\n\n🔖 Put this reference in the payment note (tap to copy):\n<code>{ref}</code>\n\nOnce sent, press the button:',
    rcSent:'✅ I sent the money',
    rcAmount:'What <b>amount</b> did you send (HTG)?',
    rcAmountBad:'❌ Write a valid amount (e.g. 500).',
    rcTxn:'Write the <b>transaction ID</b> (14 characters or more):',
    rcTxnBad:'❌ The transaction ID is too short (14 characters minimum).',
    rcTxnUsed:'❌ This transaction ID has already been used.',
    rcPhoto:'📸 Now send the <b>receipt photo</b>.',
    rcPhotoBad:'I need a photo of the receipt (not text).',
    rcReceiptUsed:'❌ This photo has already been used.',
    rcDone: '✅ <b>Top-up received</b>\n━━━━━━━━━━━━\n💰 Amount: <b>{a}</b>\n🔖 Reference: <code>{r}</code>\n⏳ Status: <b>Being verified</b>\n━━━━━━━━━━━━\nWe will let you know when your wallet is credited.',
    rcFail:'⚠️ The request was not saved. Try again later.',
    rcApproved: '✅ <b>Top-up approved</b>\n━━━━━━━━━━━━\n💰 <b>+{a}</b>\n👛 Balance: <b>{b}</b>',
    rcRejected:'🔔 <b>Top-up not approved</b>\n🔖 {r}\nContact us if you think this is a mistake.',
    siteBtn: '🛒 Website',
    rwShort: '🏆 Rewards',
    reorderLast: '🔄 Buy the last one again',
    lblPlayer: 'Player ID',
    lblTotal: 'Total',
    paid: '💰 Paid: <b>{p}</b>',
    balL: '👛 Balance: <b>{b}</b>',
    thanks: 'Thank you for your trust 💚',
    rechargeNow: '➕ Top up now',
    newProduct: '🆕 <b>New product available!</b>',
    bonusTitle: '🎁 <b>You received a bonus!</b>',
    moneyTitle: '💰 <b>You received money!</b>',
    rewardReady: '🏆 <b>Your reward is ready!</b>',
    openBtn: '🔗 Open',
    buyNow: '🛍️ Buy now',
    askPinBuy: '🔐 <b>Your PIN</b>\nSend your 4-digit PIN to confirm the purchase.\nThe message will be deleted automatically.',
  },

  es: {
    hello: '👋 ¡Hola, bienvenido a <b>Kerry Topup</b>!\nEscribe lo que necesitas, o elige un botón:',
    welcome: '💚 <b>Bienvenido a Kerry Topup</b>\n<i>Recargas Free Fire, tarjetas de regalo y más — rápido y seguro.</i>\n\n⚡ Entrega rápida\n🔒 Pago seguro\n🇭🇹 Servicio en criollo',
    connBtn: '🔑 Entrar a mi cuenta',
    outBtn: '🚪 Desconectar',
    outDone: '🚪 <b>Has cerrado sesión.</b>\nOlvidé la cuenta en este teléfono.\n\nPara volver a conectarte, envía tu <b>ID de cuenta</b> (8 dígitos).',
    hello_named: '👋 Hola <b>{n}</b>\n💰 Tu saldo: <b>{b}</b>',
    products: '🛍️ Comprar un producto',
    balance: '💰 Saldo',
    orders: '📦 Mis pedidos',
    recharge: '➕ Recarga',
    help: '🆘 SOS — Hablar con una persona (urgente)',
    lang: '🌐 Idioma',
    settings: '⚙️ Ajustes',
    setTitle: '⚙️ <b>Ajustes</b>',
    myAcct: '👤 Mi cuenta',
    acctInfo: '👤 <b>Tu cuenta</b>\n\nNombre: <b>{n}</b>\nID de cuenta: <code>{id}</code>',
    human: '🙋 Una persona',
    pickProduct: '🛍️ <b>Nuestros productos</b>\nElige un producto:',
    pickVariant: 'Elige la opción 👇',
    options: 'Opciones disponibles:',
    buy: '🛒 Comprar en kerrytopup.com',
    back: '⬅️ Atrás',
    menu: '🏠 Menú',
    next: '➡️',
    prev: '⬅️',
    noProducts: 'No hay productos por ahora.',
    noVariants: 'Las opciones llegarán pronto.',
    helpTxt: '🆘 <b>Ayuda</b>\nEscribe tu pregunta, o usa los botones. Para hablar con una persona, pulsa 🙋.',
    pickLang: '🌐 Elige tu idioma:',
    langSet: '✅ Idioma cambiado.',
    err: '⚠️ Hubo un problema. Inténtalo de nuevo.',
    askId: '🔑 <b>Iniciar sesión</b> · Paso 1/2\nEscribe tu <b>ID de Kerry Topup</b> (8 dígitos).\n📍 Lo encuentras en tu perfil en el sitio.',
    idBad: '❌ No encuentro ese ID. Revísalo y escríbelo otra vez (8 dígitos).',
    idOk: '✅ ¡Te encontré, <b>{n}</b>!',
    askPin: '🔐 <b>Tu PIN</b> · Paso 2/2\nEscribe tu PIN de 4 dígitos.\nEl mensaje se borrará automáticamente.',
    pinWrong: '❌ <b>PIN incorrecto</b>\nTe quedan {n} intento(s).',
    pinLocked: '⛔ Demasiados PIN incorrectos. Inténtalo en {m} minutos.',
    noPin: '⚠️ Aún no tienes PIN. Ve a kerrytopup.com para crearlo.',
    balanceIs: '💰 Tu saldo: <b>{b}</b>',
    ordersTitle: '📦 <b>Mis pedidos</b>\n',
    noOrders: 'Aún no tienes pedidos.',
    needId: 'Primero, necesito saber quién eres.',
    productPick: '💎 <b>{p}</b> — {v}\n💰 Precio: <b>{pr}</b>',
    askPlayer: 'Envía el <b>ID del jugador</b>:',
    askServer: 'Envía el <b>ID del servidor</b>:',
    playerOk: '✅ Jugador: <b>{n}</b>',
    playerBad: '❌ No puedo verificar ese ID. Revísalo e inténtalo de nuevo.',
    askField: 'Escribe: <b>{f}</b>',
    askAmount: '¿Qué monto quieres (en $)? Entre {a} y {b}.',
    amountBad: '❌ El monto debe estar entre {a} y {b} $.',
    confirmQ: '<i>¿Todo bien? Pulsa para confirmar.</i>',
    yes: '✅ Confirmar',
    no: '❌ Cancelar',
    cancelled: 'De acuerdo, cancelado.',
    total: '💰 Total: <b>{p}</b>',
    insufficient: '⚠️ <b>Saldo insuficiente</b>\n━━━━━━━━━━━━\n💰 Tienes: <b>{h}</b>\n🛒 Necesitas: <b>{n}</b>',
    orderOk: '✅ <b>¡Pedido exitoso!</b>\n{p} — {v}',
    orderPending: '✅ <b>Pedido recibido</b> #{n}\n⏳ En proceso. Te aviso cuando termine.',
    newBal: '💰 Nuevo saldo: <b>{b}</b>',
    pinCode: '🔑 Tu código: <code>{c}</code>',
    orderFail: '⚠️ El pedido no se completó. Revisa tu saldo, o inténtalo más tarde.',
    notOnBot: 'Este producto aún no está disponible en el bot. Cómpralo en el sitio.',
    rechargeTxt: '➕ <b>Recarga de wallet</b>\nPara recargar, ve a kerrytopup.com → Wallet. La recarga por el bot llegará pronto.',
    humanOk: '🙋 De acuerdo. Envié tu solicitud al equipo. Una persona te responderá.',
    notSure: '🤔 No entendí bien. Puedes reformular, o elegir un botón:',
    notify_done: '✅ <b>Pedido completado</b>\n💎 {p} {v}\n🆔 <code>{n}</code>',
    notify_cancel: '🔔 <b>Pedido</b> <code>{n}</code>\n{s}',
    st_en_cours: '⏳ En proceso',
    st_terminee: '✅ Terminado',
    st_annulee: '❌ Cancelado',
    st_remboursee: '↩️ Reembolsado',
    st_echouee: '❌ Fallido',
    tut:'🎬 Tutoriales',
    rwBtn:'🏆 Free Fire Reward',
    rwTitle:'🏆 <b>Free Fire Reward</b>\n¡Compra y gana recompensas gratis!\n',
    rwNone:'No hay programas de recompensa por ahora.',
    rwLeft:'{n} compra(s) restante(s)',
    rwReady:'✅ ¡Meta alcanzada! Puedes pedir tu recompensa.',
    rwAsk:'🎁 Pedir',
    rwMine:'🎁 Mis recompensas',
    rwMineTitle:'🎁 <b>Mis recompensas</b>\n',
    rwMineNone:'Aún no tienes recompensas disponibles.',
    rwWait:'⏳ {n} solicitud(es) pendiente(s) (el admin enviará el código).',
    rwSent:'✅ ¡Solicitud enviada! El admin te enviará tu código pronto.',
    rwNotYet:'Aún no alcanzas la meta.',
    rwCode:'🔑 Código',
    tutTitle:'🎬 <b>Tutoriales</b>\n👆 Toca la pregunta que quieres ver la respuesta.',
    tutNone:'Aún no hay tutoriales.',
    waBtn:'💬 WhatsApp · 38347487',
    waTxt:'📱 También puedes escribirnos por WhatsApp:',
    nextP:'Siguiente',
    viewBtn:'👁️ Ver',
    wait:'⏳ Procesando tu pedido...',
    succTitle: '✅ <b>¡Pedido realizado!</b>',
    succDesc:'Tu pedido ha sido recibido con éxito.\nGracias por elegir <b>Kerry Topup Official</b>, disfruta tus compras 🤗🛒💎',
    pendNote:'Te aviso cuando termine.',
    reorder:'🔁 Pedir de nuevo',
    lblAcct:'Nombre de la cuenta',
    rcInfo:'➕ <b>Recarga de wallet</b>\n\nEnvía el dinero a:\n📱 Número: <code>{num}</code>\n👤 Nombre: <b>{name}</b>\n\n🔖 Pon esta referencia en la nota del pago (toca para copiar):\n<code>{ref}</code>\n\nCuando lo envíes, pulsa el botón:',
    rcSent:'✅ Ya envié el dinero',
    rcAmount:'¿Qué <b>monto</b> enviaste (HTG)?',
    rcAmountBad:'❌ Escribe un monto válido (ej. 500).',
    rcTxn:'Escribe el <b>ID de transacción</b> (14 caracteres o más):',
    rcTxnBad:'❌ El ID de transacción es demasiado corto (mínimo 14 caracteres).',
    rcTxnUsed:'❌ Este ID de transacción ya fue usado.',
    rcPhoto:'📸 Ahora envía la <b>foto del recibo</b>.',
    rcPhotoBad:'Necesito una foto del recibo (no texto).',
    rcReceiptUsed:'❌ Esta foto ya fue usada.',
    rcDone: '✅ <b>Recarga recibida</b>\n━━━━━━━━━━━━\n💰 Monto: <b>{a}</b>\n🔖 Referencia: <code>{r}</code>\n⏳ Estado: <b>En verificación</b>\n━━━━━━━━━━━━\nTe avisaremos cuando tu wallet esté acreditada.',
    rcFail:'⚠️ La solicitud no se guardó. Inténtalo más tarde.',
    rcApproved: '✅ <b>Recarga aprobada</b>\n━━━━━━━━━━━━\n💰 <b>+{a}</b>\n👛 Saldo: <b>{b}</b>',
    rcRejected:'🔔 <b>Recarga no aprobada</b>\n🔖 {r}\nContáctanos si crees que es un error.',
    siteBtn: '🛒 El sitio',
    rwShort: '🏆 Recompensas',
    reorderLast: '🔄 Comprar el último otra vez',
    lblPlayer: 'ID de jugador',
    lblTotal: 'Total',
    paid: '💰 Pagado: <b>{p}</b>',
    balL: '👛 Saldo: <b>{b}</b>',
    thanks: 'Gracias por tu confianza 💚',
    rechargeNow: '➕ Recargar ahora',
    newProduct: '🆕 <b>¡Nuevo producto disponible!</b>',
    bonusTitle: '🎁 <b>¡Recibiste un bono!</b>',
    moneyTitle: '💰 <b>¡Recibiste dinero!</b>',
    rewardReady: '🏆 <b>¡Tu recompensa está lista!</b>',
    openBtn: '🔗 Abrir',
    buyNow: '🛍️ Comprar ahora',
    askPinBuy: '🔐 <b>Tu PIN</b>\nEscribe tu PIN de 4 dígitos para confirmar la compra.\nEl mensaje se borrará automáticamente.',
  },
};
const LANGS = [['ht', 'Kreyòl'], ['fr', 'Français'], ['en', 'English'], ['es', 'Español']];

/* ---------------- Style WhatsApp (mesaj yo ekri pa Kerry) ---------------- */
const WL = '━━━━━━━━━━━━━━━━━━';
const W = {
  ht: {
    brand: '💚 *KERRY TOPUP OFFICIAL*', welTitle: '👋 Byenvini nan Kerry Topup!', welSub: 'Top-up Free Fire, kat kado ak plis ankò — rapid epi sekirize.',
    perks: '⚡ Livrezon rapid\n🔒 Peman sekirize\n🇭🇹 Sèvis an Kreyòl', optConn: '🔑 Konekte nan kont mwen', optLang: '🌐 Lang', site: '🔗 Sit la : ',
    pick: '✍️ Voye nimewo opsyon ou chwazi a.', tag: '💚 Rapid • Fasil • Fyab • Sekirize',
    hello: '👋 Byenvini, *{n}* !', helloNoName: '👋 Byenvini!', bal: '💰💳 Balans Wallet: *{b}*', choose: 'Chwazi sèvis ou bezwen an:',
    m: ['🛍️ Achte yon pwodwi', '👛 Rechaje Wallet', '📦 Kòmand mwen', '🏆 Rekonpans', '📖 Tutoryèl', '🆘 SOS — Pale ak yon moun (urgent)', '⚙️ Paramèt'],
    assist: '🤖 Kerry Assistant — toujou disponib pou ede w.',
    shopTitle: '🛍️ *PWODWI KERRY TOPUP OFFICIAL*', shopWel: '💚 BYENVINI NAN BOUTIK NOU AN!\nMen tout pwodwi nou genyen kounye a 👇', catOther: 'Lòt', backMenu: '🏠 Retounen nan meni an', pickProd: '✍️ Voye nimewo pwodwi ou chwazi a.',
    packPick: '🔥 Chwazi pake ou vle achte a:', back: '↩️ Retounen', mainMenu: '🏠 Meni prensipal', packThanks: '💚 Mèsi paske ou chwazi Kerry Topup!\nPa ezite mande si w bezwen yon bagay ☺️',
    idPicked: '📦 Pwodwi chwazi: {v}', price: '💰 Pri: {pr}', idGo: '🎮 Pou kontinye acha a:', idAsk: 'Tanpri voye ID jwè {p} ou.', idEg: '📌 Egzanp: "13068988754"', idWarn: '⚠️ Verifye ID a byen anvan ou voye li. Pa voye modpas kont ou.', idHow: '👆 Pou w jwenn ID a, gade foto ki anlè a pou w wè kijan.', idTag: '💚 Kerry Topup — Rapid • Fasil • Fyab',
    cfTitle: '✅ *ENFÒMASYON ACHA OU*', lProd: '💎 Pwodwi: {v}', lId: '🎮 ID jwè: {id}', lName: '👤 Non: *{n}*', lTotal: '💰 Pri: {pr}', cfQ: 'Èske enfòmasyon sa yo kòrèk?', oConfirm: 'Konfime acha a', oChange: 'Modifye ID a', oChangeAny: 'Modifye enfòmasyon yo', oCancel: 'Anile acha a', cfFoot: '💚 Kerry Topup Official',
    pinTitle: '🔐 *VERIFIKASYON SEKIRIZE*', pinBody: '🔐 *AUTORIZASYON ACHA A*\n\nPou pase kòmand lan, konfime aksyon an ak kòd PIN Kerry Topup ou a (4 chif).\n\nLè verifikasyon an fini, kòmand ou a ap trete otomatikman.',
    procTitle: '⏳ *KÒMAND LAN AP TRETE*', procOk: 'Peman ou verifye.', procBody: 'Tanpri tann pandan n ap livre dyaman ou yo.', lPaidTotal: '💰 Total: {pr}',
    doneTitle: '🎉 *KÒMAND LIVRE AK SIKSÈ!*', doneBody: 'Acha ou a fèt avèk siksè.', paid: '💰 Montan peye: {pr}', stDone: '🟢 Estati: Fini', thanks: 'Mèsi paske ou chwazi *KERRY TOPUP OFFICIAL* 💚\nSatisfaksyon ou se priyorite nou!',
    pendTitle: '✅ *KÒMAND PRAN*', pendBody: 'Kòmand ou a anrejistre, n ap livre l pi vit posib.', stPend: '⏳ Estati: An kou', orderNo: '🆔 Nimewo kòmand: *{n}*', pinLine: '🔑 Kòd: *{c}*', oAgain: '🔁 Achte ankò', oOrders: '📦 Kòmand mwen',
    failTitle: '⚠️ *KÒMAND PA FINI*', failBody: 'Nou pa t kapab fini kòmand ou a pou kounya.\n\nSa ka gen rapò ak yon pwoblèm balans oswa yon erè pasajè nan sèvis la.\n\n💡 Verifye wallet ou anvan ou eseye ankò.', oRetry: '🔄 Eseye ankò', oSupport: '💬 Kontakte sipò',
    cancTitle: '❌ *KÒMAND ANILE*', cancBody: 'Kòmand ou a anile sou demand ou.\n\nPa gen okenn nouvo peman k ap fèt.\n\nMèsi paske ou itilize Kerry Topup. 💚',
    supTitle: '💬 *SIPÒ*', supBody: '✅ Nou resevwa demann ou.\nYon moun ap reponn ou isit la nan chat la, pran yon ti pasyans. 🙏',
    ordTitle: '📦 *KÒMAND MWEN*', ordNone: 'Ou poko gen kòmand.',
    rcTitle: '✅ *RECHAJ OU APWOUVE*', rcBal: '👛 Balans: *{b}*', buyNow: '🛍️ Achte kounya', menu: '🏠 Meni', rcFoot: '💚 Kerry Topup Official',
    bonusTitle: '🎁 *OU RESEVWA YON BONUS!*', moneyTitle: '💰 *OU RESEVWA KÒB!*', rwTitle: '🏆 *REKONPANS OU PRÈT!*', rwCode: '🔑 Kòd: *{c}*', rwMine: '🎁 Rekonpans mwen', thanksLoyal: '💚 Mèsi paske ou fidèl!', doneNotif: '✅ *KÒMAND FINI*',
  },
  fr: {
    brand: '💚 *KERRY TOPUP OFFICIAL*', welTitle: '👋 Bienvenue chez Kerry Topup !', welSub: 'Top-up Free Fire, cartes cadeaux et plus — rapide et sécurisé.',
    perks: '⚡ Livraison rapide\n🔒 Paiement sécurisé\n🇭🇹 Service en français', optConn: '🔑 Me connecter à mon compte', optLang: '🌐 Langue', site: '🔗 Site : ',
    pick: '✍️ Envoyez le numéro de l’option choisie.', tag: '💚 Rapide • Simple • Fiable • Sécurisé',
    hello: '👋 Bienvenue, *{n}* !', helloNoName: '👋 Bienvenue !', bal: '💰💳 Solde Wallet : *{b}*', choose: 'Choisissez le service dont vous avez besoin :',
    m: ['🛍️ Acheter un produit', '👛 Recharger le Wallet', '📦 Mes commandes', '🏆 Récompenses', '📖 Tutoriel', '🆘 SOS — Parler à une personne (urgent)', '⚙️ Paramètres'],
    assist: '🤖 Kerry Assistant — toujours disponible pour vous aider.',
    shopTitle: '🛍️ *PRODUITS KERRY TOPUP OFFICIAL*', shopWel: '💚 BIENVENUE DANS NOTRE BOUTIQUE !\nVoici tous nos produits disponibles 👇', catOther: 'Autres', backMenu: '🏠 Retour au menu', pickProd: '✍️ Envoyez le numéro du produit choisi.',
    packPick: '🔥 Choisissez le pack à acheter :', back: '↩️ Retour', mainMenu: '🏠 Menu principal', packThanks: '💚 Merci d’avoir choisi Kerry Topup !\nN’hésitez pas à demander si vous avez besoin de quoi que ce soit ☺️',
    idPicked: '📦 Produit choisi : {v}', price: '💰 Prix : {pr}', idGo: '🎮 Pour continuer l’achat :', idAsk: 'Veuillez envoyer votre ID joueur {p}.', idEg: '📌 Exemple : "13068988754"', idWarn: '⚠️ Vérifiez bien l’ID avant de l’envoyer. N’envoyez jamais le mot de passe de votre compte.', idHow: '👆 Pour trouver votre ID, regardez la photo ci-dessus.', idTag: '💚 Kerry Topup — Rapide • Simple • Fiable',
    cfTitle: '✅ *INFORMATIONS DE VOTRE ACHAT*', lProd: '💎 Produit : {v}', lId: '🎮 ID joueur : {id}', lName: '👤 Nom : *{n}*', lTotal: '💰 Prix : {pr}', cfQ: 'Ces informations sont-elles correctes ?', oConfirm: 'Confirmer l’achat', oChange: 'Modifier l’ID', oChangeAny: 'Modifier les informations', oCancel: 'Annuler l’achat', cfFoot: '💚 Kerry Topup Official',
    pinTitle: '🔐 *VÉRIFICATION SÉCURISÉE*', pinBody: '🔐 *AUTORISATION DE L’ACHAT*\n\nPour passer la commande vous devez confirmer l’action par votre code PIN Kerry Topup (4 chiffres).\n\nUne fois la vérification terminée, votre commande sera automatiquement prise en charge.',
    procTitle: '⏳ *COMMANDE EN COURS DE TRAITEMENT*', procOk: 'Votre paiement a été vérifié.', procBody: 'Veuillez patienter pendant la livraison de vos diamants.', lPaidTotal: '💰 Total : {pr}',
    doneTitle: '🎉 *COMMANDE LIVRÉE AVEC SUCCÈS !*', doneBody: 'Votre achat a été effectué avec succès.', paid: '💰 Montant payé : {pr}', stDone: '🟢 Statut : Terminée', thanks: 'Merci d’avoir choisi *KERRY TOPUP OFFICIAL* 💚\nVotre satisfaction est notre priorité !',
    pendTitle: '✅ *COMMANDE ENREGISTRÉE*', pendBody: 'Votre commande est enregistrée, nous la livrons au plus vite.', stPend: '⏳ Statut : En cours', orderNo: '🆔 N° de commande : *{n}*', pinLine: '🔑 Code : *{c}*', oAgain: '🔁 Racheter', oOrders: '📦 Mes commandes',
    failTitle: '⚠️ *COMMANDE NON FINALISÉE*', failBody: 'Nous n’avons pas pu terminer votre commande pour le moment.\n\nCela peut être lié à un problème de solde ou à une erreur temporaire du service.\n\n💡 Vérifiez votre portefeuille avant de réessayer.', oRetry: '🔄 Réessayer', oSupport: '💬 Contacter le support',
    cancTitle: '❌ *COMMANDE ANNULÉE*', cancBody: 'Votre commande a été annulée à votre demande.\n\nAucun nouveau paiement ne sera effectué.\n\nMerci d’avoir utilisé Kerry Topup. 💚',
    supTitle: '💬 *SUPPORT*', supBody: '✅ Nous avons reçu votre demande.\nUne personne vous répondra ici dans ce chat, merci de patienter. 🙏',
    ordTitle: '📦 *MES COMMANDES*', ordNone: 'Vous n’avez pas encore de commande.',
    rcTitle: '✅ *RECHARGE APPROUVÉE*', rcBal: '👛 Solde : *{b}*', buyNow: '🛍️ Acheter maintenant', menu: '🏠 Menu', rcFoot: '💚 Kerry Topup Official',
    bonusTitle: '🎁 *VOUS AVEZ REÇU UN BONUS !*', moneyTitle: '💰 *VOUS AVEZ REÇU DE L’ARGENT !*', rwTitle: '🏆 *VOTRE RÉCOMPENSE EST PRÊTE !*', rwCode: '🔑 Code : *{c}*', rwMine: '🎁 Mes récompenses', thanksLoyal: '💚 Merci pour votre fidélité !', doneNotif: '✅ *COMMANDE TERMINÉE*',
  },
  en: {
    brand: '💚 *KERRY TOPUP OFFICIAL*', welTitle: '👋 Welcome to Kerry Topup!', welSub: 'Free Fire top-ups, gift cards and more — fast and secure.',
    perks: '⚡ Fast delivery\n🔒 Secure payment\n🇭🇹 Service in English', optConn: '🔑 Log in to my account', optLang: '🌐 Language', site: '🔗 Website: ',
    pick: '✍️ Send the number of the option you choose.', tag: '💚 Fast • Easy • Reliable • Secure',
    hello: '👋 Welcome, *{n}* !', helloNoName: '👋 Welcome!', bal: '💰💳 Wallet balance: *{b}*', choose: 'Choose the service you need:',
    m: ['🛍️ Buy a product', '👛 Top up Wallet', '📦 My orders', '🏆 Rewards', '📖 Tutorial', '🆘 SOS — Talk to a person (urgent)', '⚙️ Settings'],
    assist: '🤖 Kerry Assistant — always available to help you.',
    shopTitle: '🛍️ *KERRY TOPUP OFFICIAL PRODUCTS*', shopWel: '💚 WELCOME TO OUR SHOP!\nHere are all our available products 👇', catOther: 'Other', backMenu: '🏠 Back to the menu', pickProd: '✍️ Send the number of the product you choose.',
    packPick: '🔥 Choose the pack you want to buy:', back: '↩️ Back', mainMenu: '🏠 Main menu', packThanks: '💚 Thank you for choosing Kerry Topup!\nFeel free to ask if you need anything ☺️',
    idPicked: '📦 Selected product: {v}', price: '💰 Price: {pr}', idGo: '🎮 To continue the purchase:', idAsk: 'Please send your {p} player ID.', idEg: '📌 Example: "13068988754"', idWarn: '⚠️ Double-check the ID before sending it. Never send your account password.', idHow: '👆 To find your ID, look at the photo above.', idTag: '💚 Kerry Topup — Fast • Easy • Reliable',
    cfTitle: '✅ *YOUR PURCHASE DETAILS*', lProd: '💎 Product: {v}', lId: '🎮 Player ID: {id}', lName: '👤 Name: *{n}*', lTotal: '💰 Price: {pr}', cfQ: 'Is this information correct?', oConfirm: 'Confirm the purchase', oChange: 'Change the ID', oChangeAny: 'Change the details', oCancel: 'Cancel the purchase', cfFoot: '💚 Kerry Topup Official',
    pinTitle: '🔐 *SECURE VERIFICATION*', pinBody: '🔐 *PURCHASE AUTHORIZATION*\n\nTo place the order, confirm the action with your Kerry Topup PIN code (4 digits).\n\nOnce the verification is done, your order will be processed automatically.',
    procTitle: '⏳ *ORDER BEING PROCESSED*', procOk: 'Your payment has been verified.', procBody: 'Please wait while your diamonds are delivered.', lPaidTotal: '💰 Total: {pr}',
    doneTitle: '🎉 *ORDER DELIVERED SUCCESSFULLY!*', doneBody: 'Your purchase was completed successfully.', paid: '💰 Amount paid: {pr}', stDone: '🟢 Status: Completed', thanks: 'Thank you for choosing *KERRY TOPUP OFFICIAL* 💚\nYour satisfaction is our priority!',
    pendTitle: '✅ *ORDER RECEIVED*', pendBody: 'Your order is recorded and we are delivering it as soon as possible.', stPend: '⏳ Status: In progress', orderNo: '🆔 Order number: *{n}*', pinLine: '🔑 Code: *{c}*', oAgain: '🔁 Buy again', oOrders: '📦 My orders',
    failTitle: '⚠️ *ORDER NOT COMPLETED*', failBody: 'We could not complete your order right now.\n\nThis may be due to a balance issue or a temporary service error.\n\n💡 Check your wallet before trying again.', oRetry: '🔄 Try again', oSupport: '💬 Contact support',
    cancTitle: '❌ *ORDER CANCELLED*', cancBody: 'Your order was cancelled at your request.\n\nNo new payment will be made.\n\nThank you for using Kerry Topup. 💚',
    supTitle: '💬 *SUPPORT*', supBody: '✅ We received your request.\nA person will reply to you here in this chat, please be patient. 🙏',
    ordTitle: '📦 *MY ORDERS*', ordNone: 'You have no orders yet.',
    rcTitle: '✅ *TOP-UP APPROVED*', rcBal: '👛 Balance: *{b}*', buyNow: '🛍️ Buy now', menu: '🏠 Menu', rcFoot: '💚 Kerry Topup Official',
    bonusTitle: '🎁 *YOU RECEIVED A BONUS!*', moneyTitle: '💰 *YOU RECEIVED MONEY!*', rwTitle: '🏆 *YOUR REWARD IS READY!*', rwCode: '🔑 Code: *{c}*', rwMine: '🎁 My rewards', thanksLoyal: '💚 Thanks for your loyalty!', doneNotif: '✅ *ORDER COMPLETED*',
  },
  es: {
    brand: '💚 *KERRY TOPUP OFFICIAL*', welTitle: '👋 ¡Bienvenido a Kerry Topup!', welSub: 'Recargas Free Fire, tarjetas de regalo y más — rápido y seguro.',
    perks: '⚡ Entrega rápida\n🔒 Pago seguro\n🇭🇹 Servicio en español', optConn: '🔑 Iniciar sesión en mi cuenta', optLang: '🌐 Idioma', site: '🔗 Sitio: ',
    pick: '✍️ Envía el número de la opción que elijas.', tag: '💚 Rápido • Fácil • Confiable • Seguro',
    hello: '👋 ¡Bienvenido, *{n}* !', helloNoName: '👋 ¡Bienvenido!', bal: '💰💳 Saldo Wallet: *{b}*', choose: 'Elige el servicio que necesitas:',
    m: ['🛍️ Comprar un producto', '👛 Recargar Wallet', '📦 Mis pedidos', '🏆 Recompensas', '📖 Tutorial', '🆘 SOS — Hablar con una persona (urgente)', '⚙️ Ajustes'],
    assist: '🤖 Kerry Assistant — siempre disponible para ayudarte.',
    shopTitle: '🛍️ *PRODUCTOS KERRY TOPUP OFFICIAL*', shopWel: '💚 ¡BIENVENIDO A NUESTRA TIENDA!\nAquí están todos nuestros productos disponibles 👇', catOther: 'Otros', backMenu: '🏠 Volver al menú', pickProd: '✍️ Envía el número del producto que elijas.',
    packPick: '🔥 Elige el paquete que quieres comprar:', back: '↩️ Volver', mainMenu: '🏠 Menú principal', packThanks: '💚 ¡Gracias por elegir Kerry Topup!\nNo dudes en preguntar si necesitas algo ☺️',
    idPicked: '📦 Producto elegido: {v}', price: '💰 Precio: {pr}', idGo: '🎮 Para continuar la compra:', idAsk: 'Por favor envía tu ID de jugador {p}.', idEg: '📌 Ejemplo: "13068988754"', idWarn: '⚠️ Verifica bien el ID antes de enviarlo. Nunca envíes la contraseña de tu cuenta.', idHow: '👆 Para encontrar tu ID, mira la foto de arriba.', idTag: '💚 Kerry Topup — Rápido • Fácil • Confiable',
    cfTitle: '✅ *DATOS DE TU COMPRA*', lProd: '💎 Producto: {v}', lId: '🎮 ID de jugador: {id}', lName: '👤 Nombre: *{n}*', lTotal: '💰 Precio: {pr}', cfQ: '¿Es correcta esta información?', oConfirm: 'Confirmar la compra', oChange: 'Modificar el ID', oChangeAny: 'Modificar los datos', oCancel: 'Cancelar la compra', cfFoot: '💚 Kerry Topup Official',
    pinTitle: '🔐 *VERIFICACIÓN SEGURA*', pinBody: '🔐 *AUTORIZACIÓN DE LA COMPRA*\n\nPara hacer el pedido, confirma la acción con tu código PIN de Kerry Topup (4 dígitos).\n\nUna vez terminada la verificación, tu pedido se procesará automáticamente.',
    procTitle: '⏳ *PEDIDO EN PROCESO*', procOk: 'Tu pago ha sido verificado.', procBody: 'Por favor espera mientras entregamos tus diamantes.', lPaidTotal: '💰 Total: {pr}',
    doneTitle: '🎉 *¡PEDIDO ENTREGADO CON ÉXITO!*', doneBody: 'Tu compra se realizó con éxito.', paid: '💰 Monto pagado: {pr}', stDone: '🟢 Estado: Terminado', thanks: 'Gracias por elegir *KERRY TOPUP OFFICIAL* 💚\n¡Tu satisfacción es nuestra prioridad!',
    pendTitle: '✅ *PEDIDO RECIBIDO*', pendBody: 'Tu pedido está registrado y lo entregamos lo antes posible.', stPend: '⏳ Estado: En proceso', orderNo: '🆔 N.º de pedido: *{n}*', pinLine: '🔑 Código: *{c}*', oAgain: '🔁 Comprar de nuevo', oOrders: '📦 Mis pedidos',
    failTitle: '⚠️ *PEDIDO NO FINALIZADO*', failBody: 'No pudimos completar tu pedido por el momento.\n\nPuede deberse a un problema de saldo o a un error temporal del servicio.\n\n💡 Revisa tu billetera antes de intentarlo de nuevo.', oRetry: '🔄 Reintentar', oSupport: '💬 Contactar soporte',
    cancTitle: '❌ *PEDIDO CANCELADO*', cancBody: 'Tu pedido fue cancelado a petición tuya.\n\nNo se realizará ningún pago nuevo.\n\nGracias por usar Kerry Topup. 💚',
    supTitle: '💬 *SOPORTE*', supBody: '✅ Recibimos tu solicitud.\nUna persona te responderá aquí en este chat, ten un poco de paciencia. 🙏',
    ordTitle: '📦 *MIS PEDIDOS*', ordNone: 'Aún no tienes pedidos.',
    rcTitle: '✅ *RECARGA APROBADA*', rcBal: '👛 Saldo: *{b}*', buyNow: '🛍️ Comprar ahora', menu: '🏠 Menú', rcFoot: '💚 Kerry Topup Official',
    bonusTitle: '🎁 *¡HAS RECIBIDO UN BONO!*', moneyTitle: '💰 *¡HAS RECIBIDO DINERO!*', rwTitle: '🏆 *¡TU RECOMPENSA ESTÁ LISTA!*', rwCode: '🔑 Código: *{c}*', rwMine: '🎁 Mis recompensas', thanksLoyal: '💚 ¡Gracias por tu lealtad!', doneNotif: '✅ *PEDIDO TERMINADO*',
  },
};
const WA_MIN = 7500000000000000, WA_MAX = 7600000000000000;
const isWaCid = (id) => Number(id) >= WA_MIN && Number(id) < WA_MAX;
const KEYS = ['0️⃣', '1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣'];
const kc = (n) => (n >= 0 && n <= 9 ? KEYS[n] : n + '.');
const lead = (s) => { const m = String(s).match(/^((?:\p{Extended_Pictographic}️?‍?)+)\s*([\s\S]*)$/u); return m ? [m[1], m[2]] : ['', String(s)]; };
const KCAP = ['0️⃣', '1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣'];
const kcap = (n) => (n === 10 ? '🔟' : String(n).split('').map((d) => KCAP[Number(d)] || d).join(''));
const emoNum = (n, label) => { const [e, r] = lead(label); return kcap(n) + ' ' + (e ? e + ' ' : '') + r; };
const subIcon = (l) => (/semaine|week|semana|sman/i.test(l) ? '🎟️ ' : /booyah|pass/i.test(l) ? '🎫 ' : /mois|month|mes\b|mwa/i.test(l) ? '📅 ' : '');

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const REDEEM_URL = 'https://kerrytopup.com/redeem';
const redeemMsg = (lang) => ({
  ht: '🎁 Pou itilize kòd la, ale sou paj Redeem nan:',
  fr: '🎁 Pour utiliser le code, allez sur la page Redeem :',
  en: '🎁 To use the code, go to the Redeem page:',
  es: '🎁 Para usar el código, ve a la página Redeem:',
}[lang] || '🎁 Pou itilize kòd la, ale sou paj Redeem nan:') + '\n' + REDEEM_URL;
const RC3 = {
  ht: { ver: '🔎 M ap verifye resi a... (kèk segonn)', ok: '✅ *RESI VERIFYE!*\n💰 +{a} nan wallet ou.\n🔖 Referans: {r}', manual: '⏳ Mwen pa t kapab verifye resi a otomatikman. Admin nan ap tcheke l epi w ap resevwa yon mesaj lè wallet ou kredite.' },
  fr: { ver: '🔎 Vérification du reçu... (quelques secondes)', ok: '✅ *REÇU VÉRIFIÉ !*\n💰 +{a} ajouté à votre wallet.\n🔖 Référence : {r}', manual: '⏳ Je n’ai pas pu vérifier le reçu automatiquement. L’admin va le contrôler et vous recevrez un message dès que votre wallet sera crédité.' },
  en: { ver: '🔎 Checking your receipt... (a few seconds)', ok: '✅ *RECEIPT VERIFIED!*\n💰 +{a} added to your wallet.\n🔖 Reference: {r}', manual: '⏳ I couldn’t verify the receipt automatically. The admin will check it and you’ll get a message once your wallet is credited.' },
  es: { ver: '🔎 Verificando tu recibo... (unos segundos)', ok: '✅ *¡RECIBO VERIFICADO!*\n💰 +{a} añadido a tu wallet.\n🔖 Referencia: {r}', manual: '⏳ No pude verificar el recibo automáticamente. El administrador lo revisará y recibirás un mensaje cuando se acredite tu wallet.' },
};
const RC2 = {
  ht: { pick: '➕ <b>Rechaj wallet</b>\n\nChwazi ki metòd peman ou vle itilize:' },
  fr: { pick: '➕ <b>Recharge du wallet</b>\n\nChoisissez votre moyen de paiement :' },
  en: { pick: '➕ <b>Wallet top-up</b>\n\nChoose the payment method you want to use:' },
  es: { pick: '➕ <b>Recarga de wallet</b>\n\nElige el método de pago que quieres usar:' },
};
/* ---------------- Rechaj NatCash otomatik ak TransCode (SMS verifye pa sèvè a) ---------------- */
const RC4 = {
  ht: { info: '➕ <b>Rechaj wallet</b>\n💳 <b>NatCash</b>\n\nVoye lajan an sou:\n📱 Nimewo: <code>{num}</code>\n👤 Non: <b>{name}</b>\n\nOu pral resevwa SMS ak TransCode ou: <code>26042056XXXXXXXX</code>\n\n👉 Voye TransCode la isit la pou rechaje kont ou.', bad: '❌ TransCode la dwe gen 14 chif. Verifye l epi voye l ankò.', found: '✅ <b>TransCode valid!</b>\n💰 Montan: <b>{a}</b>\n\nPeze bouton an pou rechaje kont ou:', go: '✅ Rechaje kont mwen', nf: '⏳ TXN ID sa poko antre nan sistèm nan. Tann yon ti moman epi eseye ankò.', used: '⚠️ TXN ID sa deja itilize.', many: '⛔ Twòp tantativ. Tann {m} minit epi eseye ankò.', manual: '⚠️ Montan sa a mande verifikasyon manyèl. Kontakte asistans lan.', err: '⚠️ Yon erè fèt. Eseye ankò.', hint: '✍️ Voye TransCode SMS la (14 chif), pa foto.' },
  fr: { info: '➕ <b>Recharge du wallet</b>\n💳 <b>NatCash</b>\n\nEnvoyez l’argent au :\n📱 Numéro : <code>{num}</code>\n👤 Nom : <b>{name}</b>\n\nVous allez recevoir un SMS avec votre TransCode : <code>26042056XXXXXXXX</code>\n\n👉 Envoyez le TransCode ici pour recharger votre compte.', bad: '❌ Le TransCode doit contenir 14 chiffres. Vérifiez-le et renvoyez-le.', found: '✅ <b>TransCode valide !</b>\n💰 Montant : <b>{a}</b>\n\nAppuyez sur le bouton pour recharger votre compte :', go: '✅ Recharger mon compte', nf: '⏳ Ce TXN ID n’est pas encore entré dans le système. Patientez un instant et réessayez.', used: '⚠️ Ce TXN ID a déjà été utilisé.', many: '⛔ Trop de tentatives. Attendez {m} minutes et réessayez.', manual: '⚠️ Ce montant nécessite une vérification manuelle. Contactez le support.', err: '⚠️ Une erreur est survenue. Réessayez.', hint: '✍️ Envoyez le TransCode du SMS (14 chiffres), pas une photo.' },
  en: { info: '➕ <b>Wallet top-up</b>\n💳 <b>NatCash</b>\n\nSend the money to:\n📱 Number: <code>{num}</code>\n👤 Name: <b>{name}</b>\n\nYou will receive an SMS with your TransCode: <code>26042056XXXXXXXX</code>\n\n👉 Send the TransCode here to top up your account.', bad: '❌ The TransCode must have 14 digits. Check it and send it again.', found: '✅ <b>Valid TransCode!</b>\n💰 Amount: <b>{a}</b>\n\nPress the button to top up your account:', go: '✅ Top up my account', nf: '⏳ This TXN ID has not entered the system yet. Wait a moment and try again.', used: '⚠️ This TXN ID has already been used.', many: '⛔ Too many attempts. Wait {m} minutes and try again.', manual: '⚠️ This amount needs manual verification. Contact support.', err: '⚠️ Something went wrong. Try again.', hint: '✍️ Send the SMS TransCode (14 digits), not a photo.' },
  es: { info: '➕ <b>Recarga de wallet</b>\n💳 <b>NatCash</b>\n\nEnvía el dinero a:\n📱 Número: <code>{num}</code>\n👤 Nombre: <b>{name}</b>\n\nRecibirás un SMS con tu TransCode: <code>26042056XXXXXXXX</code>\n\n👉 Envía el TransCode aquí para recargar tu cuenta.', bad: '❌ El TransCode debe tener 14 dígitos. Revísalo y envíalo otra vez.', found: '✅ <b>¡TransCode válido!</b>\n💰 Monto: <b>{a}</b>\n\nPulsa el botón para recargar tu cuenta:', go: '✅ Recargar mi cuenta', nf: '⏳ Este TXN ID aún no ha entrado al sistema. Espera un momento e inténtalo de nuevo.', used: '⚠️ Este TXN ID ya fue utilizado.', many: '⛔ Demasiados intentos. Espera {m} minutos e inténtalo de nuevo.', manual: '⚠️ Este monto requiere verificación manual. Contacta soporte.', err: '⚠️ Ocurrió un error. Inténtalo de nuevo.', hint: '✍️ Envía el TransCode del SMS (14 dígitos), no una foto.' },
};
/* ---------------- Redeem Gift Card dirèkteman nan bot la ---------------- */
const PIN_RE = /KT-[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}/i;
const RD = {
  ht: {
    menu: '🎁 Redeem Gift Card', menuBack: '🏠 Meni', ok: '✅ Konfime', no: '❌ Anile', retry: '🔁 Eseye ankò',
    askPin: '🎁 *REDEEM GIFT CARD*\n\nVoye kòd Gift Card ou a (li kòmanse ak KT-).',
    pinBad: '❌ Kòd sa a pa valid. Verifye l epi voye l ankò.',
    pinUsed: '⚠️ Kòd sa a deja itilize.',
    tooMany: '⛔ Twòp move eseye. Tanpri tann kèk minit epi eseye ankò.',
    cfgErr: '⚠️ Gift Card sa a poko konfigire kòrèkteman. Kontakte sipò a.',
    netErr: '⚠️ Pwoblèm koneksyon. Eseye ankò nan kèk segonn.',
    pinOk: '✅ *KÒD VALID!*\n💎 {d} dyaman{b}',
    bonusPart: ' + 🎁 {b} bonus',
    askId: '🎮 Kounye a, voye <b>ID jwè Free Fire</b> la (5 a 15 chif).',
    idBad: '❌ ID a pa valid. Voye sèlman chif (5 a 15).',
    playerBad: '❌ Mwen pa jwenn kont sa a. Verifye ID a epi eseye ankò.',
    cfTitle: '✅ *KONFIME REDEEM*', cfBody: 'Èske enfòmasyon sa yo kòrèk?', lGift: '💎 Gift Card: {d} dyaman{b}', lId: '🎮 ID jwè: {id}', lName: '👤 Non: *{n}*',
    wait: '⏳ Ap livre dyaman yo... tanpri tann.',
    doneTitle: '🎉 *REDEEM FINI AK SIKSÈ!*', doneBody: 'Dyaman yo voye sou kont jwè a.', pendTitle: '✅ *REDEEM PRAN*', pendBody: 'Kòmand ou a anrejistre, dyaman yo ap rive talè.',
    orderNo: '🆔 Nimewo kòmand: *{n}*', claimErr: '⚠️ Nou pa t kapab fini redeem lan. Verifye epi eseye ankò, oswa kontakte sipò.',
    thanks: 'Mèsi paske ou chwazi *KERRY TOPUP OFFICIAL* 💚',
  },
  fr: {
    menu: '🎁 Utiliser une Gift Card', menuBack: '🏠 Menu', ok: '✅ Confirmer', no: '❌ Annuler', retry: '🔁 Réessayer',
    askPin: '🎁 *UTILISER UNE GIFT CARD*\n\nEnvoyez le code de votre Gift Card (il commence par KT-).',
    pinBad: '❌ Ce code n’est pas valide. Vérifiez-le et renvoyez-le.',
    pinUsed: '⚠️ Ce code a déjà été utilisé.',
    tooMany: '⛔ Trop de tentatives incorrectes. Attendez quelques minutes puis réessayez.',
    cfgErr: '⚠️ Cette Gift Card n’est pas encore correctement configurée. Contactez le support.',
    netErr: '⚠️ Problème de connexion. Réessayez dans quelques secondes.',
    pinOk: '✅ *CODE VALIDE !*\n💎 {d} diamants{b}',
    bonusPart: ' + 🎁 {b} bonus',
    askId: '🎮 Envoyez maintenant l’<b>ID du joueur Free Fire</b> (5 à 15 chiffres).',
    idBad: '❌ ID invalide. Envoyez uniquement des chiffres (5 à 15).',
    playerBad: '❌ Je ne trouve pas ce compte. Vérifiez l’ID et réessayez.',
    cfTitle: '✅ *CONFIRMER L’UTILISATION*', cfBody: 'Ces informations sont-elles correctes ?', lGift: '💎 Gift Card : {d} diamants{b}', lId: '🎮 ID joueur : {id}', lName: '👤 Nom : *{n}*',
    wait: '⏳ Livraison des diamants en cours... patientez.',
    doneTitle: '🎉 *GIFT CARD UTILISÉE !*', doneBody: 'Les diamants ont été envoyés sur le compte du joueur.', pendTitle: '✅ *DEMANDE PRISE EN COMPTE*', pendBody: 'Votre commande est enregistrée, les diamants arrivent bientôt.',
    orderNo: '🆔 Numéro de commande : *{n}*', claimErr: '⚠️ Nous n’avons pas pu terminer l’opération. Vérifiez et réessayez, ou contactez le support.',
    thanks: 'Merci d’avoir choisi *KERRY TOPUP OFFICIAL* 💚',
  },
  en: {
    menu: '🎁 Redeem Gift Card', menuBack: '🏠 Menu', ok: '✅ Confirm', no: '❌ Cancel', retry: '🔁 Try again',
    askPin: '🎁 *REDEEM GIFT CARD*\n\nSend your Gift Card code (it starts with KT-).',
    pinBad: '❌ This code is not valid. Check it and send it again.',
    pinUsed: '⚠️ This code has already been used.',
    tooMany: '⛔ Too many wrong attempts. Please wait a few minutes and try again.',
    cfgErr: '⚠️ This Gift Card is not configured correctly yet. Please contact support.',
    netErr: '⚠️ Connection problem. Try again in a few seconds.',
    pinOk: '✅ *VALID CODE!*\n💎 {d} diamonds{b}',
    bonusPart: ' + 🎁 {b} bonus',
    askId: '🎮 Now send the <b>Free Fire player ID</b> (5 to 15 digits).',
    idBad: '❌ Invalid ID. Send digits only (5 to 15).',
    playerBad: '❌ I can’t find that account. Check the ID and try again.',
    cfTitle: '✅ *CONFIRM REDEEM*', cfBody: 'Is this information correct?', lGift: '💎 Gift Card: {d} diamonds{b}', lId: '🎮 Player ID: {id}', lName: '👤 Name: *{n}*',
    wait: '⏳ Delivering your diamonds... please wait.',
    doneTitle: '🎉 *REDEEM COMPLETE!*', doneBody: 'The diamonds were sent to the player’s account.', pendTitle: '✅ *REDEEM RECEIVED*', pendBody: 'Your order is registered, the diamonds will arrive shortly.',
    orderNo: '🆔 Order number: *{n}*', claimErr: '⚠️ We couldn’t finish the redeem. Check and try again, or contact support.',
    thanks: 'Thank you for choosing *KERRY TOPUP OFFICIAL* 💚',
  },
  es: {
    menu: '🎁 Canjear Gift Card', menuBack: '🏠 Menú', ok: '✅ Confirmar', no: '❌ Cancelar', retry: '🔁 Reintentar',
    askPin: '🎁 *CANJEAR GIFT CARD*\n\nEnvía el código de tu Gift Card (empieza con KT-).',
    pinBad: '❌ Este código no es válido. Revísalo y envíalo otra vez.',
    pinUsed: '⚠️ Este código ya fue utilizado.',
    tooMany: '⛔ Demasiados intentos incorrectos. Espera unos minutos e inténtalo de nuevo.',
    cfgErr: '⚠️ Esta Gift Card aún no está configurada correctamente. Contacta con soporte.',
    netErr: '⚠️ Problema de conexión. Inténtalo de nuevo en unos segundos.',
    pinOk: '✅ *¡CÓDIGO VÁLIDO!*\n💎 {d} diamantes{b}',
    bonusPart: ' + 🎁 {b} de bono',
    askId: '🎮 Ahora envía el <b>ID del jugador de Free Fire</b> (5 a 15 dígitos).',
    idBad: '❌ ID no válido. Envía solo dígitos (5 a 15).',
    playerBad: '❌ No encuentro esa cuenta. Revisa el ID e inténtalo de nuevo.',
    cfTitle: '✅ *CONFIRMAR CANJE*', cfBody: '¿Es correcta esta información?', lGift: '💎 Gift Card: {d} diamantes{b}', lId: '🎮 ID del jugador: {id}', lName: '👤 Nombre: *{n}*',
    wait: '⏳ Entregando tus diamantes... espera un momento.',
    doneTitle: '🎉 *¡CANJE COMPLETADO!*', doneBody: 'Los diamantes fueron enviados a la cuenta del jugador.', pendTitle: '✅ *CANJE RECIBIDO*', pendBody: 'Tu pedido está registrado, los diamantes llegarán pronto.',
    orderNo: '🆔 Número de pedido: *{n}*', claimErr: '⚠️ No pudimos terminar el canje. Revisa e inténtalo de nuevo, o contacta con soporte.',
    thanks: 'Gracias por elegir *KERRY TOPUP OFFICIAL* 💚',
  },
};
const money = (n) => Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' HTG';
const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => (o && o[k] != null ? o[k] : ''));
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9+]/g, '');
const isPinProduct = (p) => p.type === 'pin';

async function sha256hex(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');
}

/* ---------------- Asistan: repons pou mo kouran (achte / topup) ---------------- */
const ASSISTANT_NAME = 'Touski';
const A = {
  ht: {
    want: '👋 Bonjou! Mwen se <b>' + ASSISTANT_NAME + '</b>, asistan <b>Kerry Topup Official</b>.\nOu di : <i>« {q} »</i> — se byen, mwen kapab ede w!\n\nMen mwen gen yon kesyon pou ou : <b>ki pwodwi ou bezwen achte?</b> 👇',
    many: '✅ Dakò, se byen! Gen plizye opsyon sou sit la, men yo :',
    pickOne: '👆 Chwazi youn nan yo, oswa ekri non egzak la.',
    precise: '✅ Mèsi pou presizyon an! Men tout pake yo pou ou 👇',
  },
  fr: {
    want: '👋 Bonjour ! Je suis <b>' + ASSISTANT_NAME + '</b>, l’assistant de <b>Kerry Topup Official</b>.\nVous dites : <i>« {q} »</i> — très bien, je peux vous aider !\n\nJ’ai une question : <b>quel produit voulez-vous acheter ?</b> 👇',
    many: '✅ D’accord, très bien ! Il y a plusieurs options sur le site, les voici :',
    pickOne: '👆 Choisissez-en une, ou écrivez le nom exact.',
    precise: '✅ Merci pour la précision ! Voici tous les packs 👇',
  },
  en: {
    want: '👋 Hello! I’m <b>' + ASSISTANT_NAME + '</b>, the assistant of <b>Kerry Topup Official</b>.\nYou said: <i>« {q} »</i> — great, I can help!\n\nI have one question: <b>which product do you want to buy?</b> 👇',
    many: '✅ Okay, great! There are several options on the site, here they are:',
    pickOne: '👆 Choose one, or write the exact name.',
    precise: '✅ Thanks for being specific! Here are all the packs 👇',
  },
  es: {
    want: '👋 ¡Hola! Soy <b>' + ASSISTANT_NAME + '</b>, el asistente de <b>Kerry Topup Official</b>.\nDices: <i>« {q} »</i> — ¡perfecto, puedo ayudarte!\n\nTengo una pregunta: <b>¿qué producto quieres comprar?</b> 👇',
    many: '✅ ¡De acuerdo! Hay varias opciones en el sitio, aquí están:',
    pickOne: '👆 Elige una, o escribe el nombre exacto.',
    precise: '✅ ¡Gracias por la precisión! Aquí están todos los paquetes 👇',
  },
};

/* --------------------------------- bot --------------------------------- */
/* ---------------- Verifikasyon resi NatCash (menm règ ak sit la) ---------------- */
const HT_TZ = 'America/Port-au-Prince';
function htMs(y, mo, d, h, mi, s) {
  const guess = Date.UTC(y, mo - 1, d, h, mi, s || 0);
  const fmt = new Intl.DateTimeFormat('en-US', { timeZone: HT_TZ, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
  const o = {}; for (const x of fmt.formatToParts(new Date(guess))) o[x.type] = x.value;
  return guess - (Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour, +o.minute, +o.second) - guess);
}
export function verifyNatcash(text, confidence, ctx) {
  text = String(text || ''); confidence = Number(confidence) || 0;
  const cleanUpper = text.toUpperCase().replace(/\s+/g, ' ');
  const digitsOnly = text.replace(/\D/g, '');
  const qualityOk = confidence >= 35 && text.trim().length >= 15;
  const isSms = /TRANSCODE/i.test(text) || /\bBALANS\s*OU\b/i.test(text) || /\bFRE\s*:/i.test(text) || /YOUR\s*BALANCE/i.test(text) || /\bSOLDE\b/i.test(text);
  const isApp = /\bKONTNI\b/i.test(text) || /ID\s*TRANZAKSYON/i.test(text) || /TRANZAKSYON\s*AVEK\s*SIKS/i.test(text)
    || /TRANSACTION\s*ID/i.test(text) || /SUCCESSFUL\s*TRANSACTION/i.test(text) || /RECIPIENT.{0,15}(NAME|PHONE)/i.test(text)
    || /ID\s*DE\s*TRANSACTION/i.test(text) || /TRANSACTION\s*R[EÉ]USSIE/i.test(text) || /DESTINATAIRE/i.test(text);
  const receiptType = isSms && !isApp ? 'sms' : (isApp ? 'app' : 'inconnu');
  const txnDigits = String(ctx.txn || '').replace(/\D/g, '');
  const txnOk = txnDigits ? digitsOnly.includes(txnDigits) : false;
  const amountOk = ctx.amount ? new RegExp('\\b' + Math.round(ctx.amount) + '\\b').test(digitsOnly + ' ' + text.replace(/[.,]00/g, '')) : false;
  const numberOk = !!ctx.number && digitsOnly.includes(String(ctx.number));
  const nameNorm = cleanUpper.replace(/[^A-Z ]/g, '');
  const hasName = nameNorm.includes('CADET') && (nameNorm.includes('VANSKERRY') || (nameNorm.includes('VANS') && nameNorm.includes('KERRY')));
  const noAccent = cleanUpper.normalize('NFD').replace(/[̀-ͯ]/g, '');
  const smsRec = noAccent.match(/TRANSFER(?:E|RED)?\s+[\d.,]+\s*(?:HTG)?\s*(?:A|TO)\s+([A-Z .]{3,40})/);
  const appRec = noAccent.match(/(?:NON\s*RESEPTE\s*A|RECIPIENT.{0,15}NAME|NOM\s*DU\s*DESTINATAIRE)[:\s]+([A-Z .]{3,40})/);
  const rec = smsRec || appRec;
  const nameOk = hasName && (!rec || (rec[1].includes('CADET') && (rec[1].includes('VANSKERRY') || (rec[1].includes('VANS') && rec[1].includes('KERRY')))));
  const dateMatch = text.match(/(\d{2})\/(\d{2})\/(\d{4})\D{0,15}?(\d{2}):(\d{2})(?::(\d{2}))?/);
  const timeFirst = text.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?\D{0,8}?(\d{2})\/(\d{2})\/(\d{4})/);
  const now = ctx.now || Date.now();
  let timeOk = null, minutesAgo = null, receiptMs = null;
  { let dd, mm, yyyy, hh, mi, ss;
    if (dateMatch) { [, dd, mm, yyyy, hh, mi, ss] = dateMatch; } else if (timeFirst) { [, hh, mi, ss, dd, mm, yyyy] = timeFirst; }
    if (dd) { receiptMs = htMs(+yyyy, +mm, +dd, +hh, +mi, ss ? +ss : 0); minutesAgo = Math.round((now - receiptMs) / 60000); timeOk = minutesAgo >= -2 && minutesAgo <= 10; } }
  let afterStartOk = false;
  if (receiptMs !== null && ctx.startMs) afterStartOk = receiptMs >= (ctx.startMs - 60 * 1000) && receiptMs <= (now + 2 * 60 * 1000);
  const anyDate = text.match(/(\d{2})\/(\d{2})\/(\d{4})/);
  const refApplicable = receiptType === 'app';
  const refDigits = String(ctx.ref || '').replace(/\D/g, '');
  const refOk = refApplicable ? (refDigits ? digitsOnly.includes(refDigits) : false) : null;
  let idDateOk = false, rcDateOk = false;
  try {
    const tp = new Intl.DateTimeFormat('en-CA', { timeZone: HT_TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(now)).split('-');
    const todayYmd = tp[0].slice(2) + tp[1] + tp[2];
    const idDateStr = txnDigits.slice(0, 6);
    idDateOk = idDateStr === todayYmd;
    if (anyDate) { const rcYmd = String(anyDate[3]).slice(2) + anyDate[2] + anyDate[1]; rcDateOk = rcYmd === idDateStr && rcYmd === todayYmd; }
  } catch (_) {}
  return { receiptType, qualityOk, confidence, numberOk, nameOk, amountOk, txnOk, timeOk, minutesAgo, refApplicable, refOk, idDateOk, rcDateOk, afterStartOk, via: 'bot' };
}
export const natcashAllGood = (c) => !!c && c.qualityOk && c.numberOk && c.nameOk && c.amountOk && c.txnOk
  && (c.receiptType === 'sms' ? true : c.timeOk === true) && (c.refApplicable ? c.refOk === true : true)
  && c.idDateOk === true && c.rcDateOk === true && c.afterStartOk === true;

export function makeBot({ token, db, fetchFn, mintUser, groq, ntfy, waPush, ocr }) {
  let waMass = false;
  const wa = (chat) => isWaCid(chat.chat_id);
  const w = (chat) => W[chat.lang] || W.ht;
  const baseName = (n) => String(n || '').replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  const api = async (method, body) => {
    if (token !== 'WEB' && body && isWaCid(body.chat_id)) {
      if (!waPush) return { ok: false };
      if (method === 'sendMessage') { try { await waPush({ cid: body.chat_id, text: body.text, kb: body.reply_markup || null, mass: waMass }); } catch (_) { return { ok: false }; } }
      return { ok: true, result: { message_id: 0 } };
    }
    const r = await fetchFn(`https://api.telegram.org/bot${token}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return r.json().catch(() => ({}));
  };
  const send = (chat, text, kb) => api('sendMessage', { chat_id: chat, text, parse_mode: 'HTML', reply_markup: kb, disable_web_page_preview: true });

  /* ----- chat state ----- */
  async function getChat(id, hint) {
    let row = null;
    try { const r = await db.from('tg_chats').select('*').eq('chat_id', id).maybeSingle(); row = r.data; } catch (_) {}
    const h = String(hint || '').slice(0, 2).toLowerCase();
    const lang = row && T[row.lang] ? row.lang : 'ht';
    return { chat_id: id, lang, user_id: row?.user_id || null, name: row?.name || null, state: row?.state || {}, pin_fail: row?.pin_fail || 0, locked_until: row?.locked_until || null, isNew: !row, _h: h };
  }
  async function saveChat(c) {
    try {
      await db.from('tg_chats').upsert({ chat_id: c.chat_id, lang: c.lang, user_id: c.user_id, name: c.name, state: c.state || {}, pin_fail: c.pin_fail || 0, locked_until: c.locked_until || null, updated_at: new Date().toISOString() }, { onConflict: 'chat_id' });
    } catch (_) {}
  }

  const kbMenu = (t) => ({ inline_keyboard: [[{ text: t.products, callback_data: 'l:0' }], [{ text: t.recharge, callback_data: 'rec' }, { text: t.orders, callback_data: 'ord' }], [{ text: t.rwShort, callback_data: 'rw' }, { text: t.tut, callback_data: 'tut' }], [{ text: (RD[Object.keys(T).find((k) => T[k] === t)] || RD.ht).menu, callback_data: 'rd' }], [{ text: t.help, callback_data: 'hum' }, { text: t.settings, callback_data: 'set' }]] });
  const kbWithWa = (t) => { const k = kbMenu(t); return { inline_keyboard: [[{ text: t.waBtn, url: WA_LINK }], ...k.inline_keyboard] }; };
  const kbMenuOnly = (t) => ({ inline_keyboard: [[{ text: t.menu, callback_data: 'm' }]] });
  /* WhatsApp: bouton ak nimewo eksplisit (kt_inline = opsyon yo deja nan tèks la) */
  const wkb = (btns) => ({ inline_keyboard: btns.map((b) => [b]), kt_inline: true });

  /* ----- catalog ----- */
  async function loadProducts() {
    let r = await db.from('products').select('id,name,icon,image,active,sort_order,type,form_fields,category').order('sort_order', { ascending: true });
    if (r.error) r = await db.from('products').select('id,name,icon,image,active,sort_order,type,form_fields').order('sort_order', { ascending: true });
    if (r.error) throw r.error;
    return (r.data || []).filter((p) => p.active !== false);
  }
  async function loadVariants(pid) {
    const { data } = await db.from('variants').select('*').eq('product_id', pid).order('sort_order', { ascending: true });
    return data || [];
  }
  async function findVariantById(id) {
    const { data } = await db.from('variants').select('*').eq('id', id).maybeSingle();
    if (!data) return null;
    const { data: p } = await db.from('products').select('id,name,icon,active,type,form_fields').eq('id', data.product_id).maybeSingle();
    if (!p || p.active === false) return null;
    return { v: data, p };
  }
  async function loadCalc(pid) {
    const { data } = await db.from('manual_configs').select('*').eq('product_id', pid).maybeSingle();
    return data ? { taux: Number(data.taux), frais: Number(data.frais || 0), min: Number(data.min_amount), max: Number(data.max_amount), fields: data.fields || [], tiers: data.fee_tiers || [] } : null;
  }
  const feeFor = (c, a) => { const m = (c.tiers || []).find((x) => a >= x.min && a <= x.max); return m ? Number(m.fee) : c.frais || 0; };
  const fieldLabel = (f) => (typeof f === 'string' ? f : f?.label || f?.name || '');

  /* ----- PIN ----- */
  async function checkPin(chat, pin) {
    const now = Date.now();
    if (chat.locked_until && new Date(chat.locked_until).getTime() > now) return { ok: false, locked: Math.ceil((new Date(chat.locked_until).getTime() - now) / 60000) };
    const { data } = await db.auth.admin.getUserById(chat.user_id);
    const meta = data?.user?.user_metadata?.kt_pin;
    if (!meta || !meta.h || !meta.s) return { ok: false, noPin: true };
    const h = await sha256hex(meta.s + ':' + chat.user_id + ':' + pin);
    if (h === meta.h) { chat.pin_fail = 0; chat.locked_until = null; return { ok: true }; }
    chat.pin_fail = (chat.pin_fail || 0) + 1;
    if (chat.pin_fail >= MAX_PIN_FAIL) {
      chat.locked_until = new Date(now + LOCK_MIN * 60000).toISOString(); chat.pin_fail = 0;
      try { await ntfy('🔐 Telegram: PIN bloke', '👤 ' + (chat.name || chat.user_id) + '\nTwòp move PIN sou bot Telegram.', 'high', 'lock'); } catch (_) {}
      return { ok: false, locked: LOCK_MIN };
    }
    return { ok: false, left: MAX_PIN_FAIL - chat.pin_fail };
  }

  /* ----- views ----- */
  async function showMenu(chat, t, edit) {
    if (wa(chat)) {
      const X = w(chat);
      if (!chat.user_id) {
        const txt = [X.brand, WL, X.welTitle, '', X.welSub, '', X.perks, '', emoNum(1, X.optConn), emoNum(2, X.optLang), '', X.site + SITE, WL, X.pick, X.tag].join('\n');
        return out(chat, edit, txt, wkb([{ text: X.optConn, callback_data: 'conn', n: 1 }, { text: X.optLang, callback_data: 'g', n: 2 }]));
      }
      let bal0 = 0; try { bal0 = await getBalance(chat.user_id); } catch (_) {}
      const cbs = ['l:0', 'rec', 'ord', 'rw', 'tut', 'hum', 'set', 'rd'];
      const labels = [...X.m, (RD[chat.lang] || RD.ht).menu];
      const txt = [X.brand, WL, chat.name ? fill(X.hello, { n: esc(chat.name) }) : X.helloNoName, '', fill(X.bal, { b: money(bal0) }), '', X.choose, '', ...labels.map((l, i) => emoNum(i + 1, l)), '', WL, X.assist, '', X.pick, X.tag].join('\n');
      return out(chat, edit, txt, wkb(cbs.map((c, i) => ({ text: labels[i], callback_data: c, n: i + 1 }))));
    }
    if (!chat.user_id) return out(chat, edit, t.welcome, { inline_keyboard: [[{ text: t.connBtn, callback_data: 'conn' }], [{ text: t.lang, callback_data: 'g' }, { text: t.siteBtn, url: SITE }]] });
    let bal = 0; try { bal = await getBalance(chat.user_id); } catch (_) {}
    const text = chat.name ? fill(t.hello_named, { n: esc(chat.name), b: money(bal) }) : t.hello;
    return out(chat, edit, text, kbMenu(t));
  }
  function out(chat, edit, text, kb) {
    if (edit && edit.message_id) {
      return api('editMessageText', { chat_id: chat.chat_id, message_id: edit.message_id, text, parse_mode: 'HTML', reply_markup: kb, disable_web_page_preview: true }).then(async (r) => {
        if (r && r.ok === false && !/not modified/i.test(String(r.description || ''))) {
          try { await api('deleteMessage', { chat_id: chat.chat_id, message_id: edit.message_id }); } catch (_) {}
          return send(chat.chat_id, text, kb);
        }
        return r;
      });
    }
    return send(chat.chat_id, text, kb);
  }
  const ID_HOW = { ht: '👆 Pou w jwenn ID a, gade foto ki anlè a pou w wè kijan.', fr: '👆 Pour trouver votre ID, regardez la photo ci-dessus.', en: '👆 To find your ID, look at the photo above.', es: '👆 Para encontrar tu ID, mira la foto de arriba.' };
  async function sendIdGuide(chat, caption) {
    try { const r = await sendPhotoSmart(chat.chat_id, SITE + '/uid-guide.jpg', caption); if (r && r.ok !== false) return r; } catch (_) {}
    return send(chat.chat_id, caption);
  }
  async function sendPhotoSmart(chatId, image, caption, kb) {
    if (token !== 'WEB' && isWaCid(chatId)) {
      if (!waPush) return { ok: false };
      try {
        let img = String(image || '').trim(); if (img.startsWith('/')) img = SITE + img;
        const p = { cid: chatId, text: caption, kb: kb || null, mass: waMass };
        const m = img.match(/^data:image\/[a-z+.-]+;base64,(.+)$/i);
        if (m) p.photo_b64 = m[1]; else if (/^https?:\/\//i.test(img)) p.photo = img; else return { ok: false };
        await waPush(p); return { ok: true, result: { message_id: 0 } };
      } catch (_) { return { ok: false }; }
    }
    try {
      let img = String(image || '').trim();
      if (img.startsWith('/')) img = SITE + img;
      if (/^https?:\/\//i.test(img)) return await api('sendPhoto', { chat_id: chatId, photo: img, caption, parse_mode: 'HTML', reply_markup: kb });
      const m = img.match(/^data:(image\/(?:png|jpe?g|webp|gif));base64,(.+)$/i);
      if (m) {
        const bin = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0));
        const fd = new FormData();
        fd.append('chat_id', String(chatId)); fd.append('caption', caption); fd.append('parse_mode', 'HTML'); fd.append('reply_markup', JSON.stringify(kb));
        fd.append('photo', new Blob([bin], { type: m[1] }), 'p.' + m[1].split('/')[1].replace('jpeg', 'jpg'));
        const r = await fetchFn(`https://api.telegram.org/bot${token}/sendPhoto`, { method: 'POST', body: fd });
        return await r.json().catch(() => ({ ok: false }));
      }
    } catch (_) {}
    return { ok: false };
  }
  async function clearCards(chat, edit) {
    const ids = new Set(((chat.state && chat.state.cards) || []).map(Number));
    if (edit && edit.message_id) ids.add(Number(edit.message_id));
    await Promise.all([...ids].filter(Boolean).map((id) => api('deleteMessage', { chat_id: chat.chat_id, message_id: id }).catch(() => {})));
    if (chat.state && chat.state.cards) { chat.state = { ...chat.state, cards: [] }; }
  }

  async function waList(chat, t, edit) {
    const X = w(chat);
    const list = await loadProducts();
    await clearCards(chat, edit);
    if (!list.length) return send(chat.chat_id, t.noProducts, kbMenuOnly(t));
    let cats = []; try { const r = await db.from('categories').select('name,icon,sort_order').order('sort_order', { ascending: true }); cats = r.data || []; } catch (_) {}
    const cmap = new Map(cats.map((c) => [String(c.name).toLowerCase(), c]));
    const groups = new Map();
    for (const p of list) { const k = String(p.category || '').trim() || X.catOther; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(p); }
    const pos = (k) => { const i = cats.findIndex((c) => String(c.name).toLowerCase() === k.toLowerCase()); return i < 0 ? 999 : i; };
    const order = [...groups.keys()].sort((a, b) => pos(a) - pos(b));
    const defIcon = { jeux: '🎮', 'gift cards': '💳', 'gift card': '💳' };
    const lines = []; const btns = []; let n = 0;
    for (const k of order) {
      const c = cmap.get(k.toLowerCase());
      const ic = (c && c.icon && String(c.icon).length <= 4) ? c.icon : (defIcon[k.toLowerCase()] || '');
      lines.push('*' + esc(k) + (ic ? ' ' + ic : '') + '*');
      for (const p of groups.get(k)) { n++; const pic = (p.icon && String(p.icon).length <= 4) ? p.icon + ' ' : '🎮 '; lines.push(kc(n) + ' ' + pic + esc(p.name)); btns.push({ text: p.name, callback_data: 'p:' + p.id, n }); }
      lines.push('');
    }
    btns.push({ text: X.backMenu, callback_data: 'm', n: 0 });
    const txt = [X.shopTitle, WL, '', X.shopWel, '', ...lines, WL, kc(0) + ' ' + X.backMenu, '', X.pickProd, X.tag].join('\n');
    chat.state = { ...(chat.state || {}), cards: [] }; await saveChat(chat);
    return send(chat.chat_id, txt, wkb(btns));
  }
  async function listProducts(chat, t, page, edit) {
    if (wa(chat)) return waList(chat, t, edit);
    const list = await loadProducts();
    await clearCards(chat, edit);
    if (!list.length) return send(chat.chat_id, t.noProducts, kbMenuOnly(t));
    const pages = Math.ceil(list.length / CARDS_PER_PAGE);
    const pg = Math.min(Math.max(parseInt(page || '0', 10) || 0, 0), pages - 1);
    const ids = [];
    const h = await send(chat.chat_id, t.pickProduct + (pages > 1 ? ' (' + (pg + 1) + '/' + pages + ')' : ''));
    if (h && h.result) ids.push(h.result.message_id);
    for (const p of list.slice(pg * CARDS_PER_PAGE, pg * CARDS_PER_PAGE + CARDS_PER_PAGE)) {
      const cap = ((p.icon && String(p.icon).length <= 4) ? p.icon + ' ' : '') + '<b>' + esc(p.name) + '</b>';
      const kb = { inline_keyboard: [[{ text: t.viewBtn, callback_data: 'p:' + p.id }]] };
      let r = p.image ? await sendPhotoSmart(chat.chat_id, p.image, cap, kb) : { ok: false };
      if (!r || !r.ok) r = await send(chat.chat_id, cap, kb);
      if (r && r.result) ids.push(r.result.message_id);
    }
    const nav = [];
    if (pg > 0) nav.push({ text: t.prev + ' ' + pg + '/' + pages, callback_data: 'l:' + (pg - 1) });
    if (pg < pages - 1) nav.push({ text: t.nextP + ' ➡️ ' + (pg + 2) + '/' + pages, callback_data: 'l:' + (pg + 1) });
    const rows = []; if (nav.length) rows.push(nav); rows.push([{ text: t.menu, callback_data: 'm' }]);
    const n = await send(chat.chat_id, pages > 1 ? '📄 ' + (pg + 1) + '/' + pages : '👆', { inline_keyboard: rows });
    if (n && n.result) ids.push(n.result.message_id);
    chat.state = { ...(chat.state || {}), cards: ids }; await saveChat(chat);
  }

  async function showProduct(chat, t, pid, edit) {
    const { data: p } = await db.from('products').select('id,name,image,active,type,form_fields').eq('id', pid).maybeSingle();
    if (!p || p.active === false) return listProducts(chat, t, 0, edit);
    await clearCards(chat, edit); edit = null; await saveChat(chat);
    if (p.type === 'calculator') {
      const c = await loadCalc(p.id);
      const body = '<b>' + esc(p.name) + '</b>' + (c ? '\n' + c.min + ' – ' + c.max + ' $ · ' + c.taux + ' G' : '');
      return out(chat, edit, body, { inline_keyboard: [[{ text: t.yes, callback_data: 'cx:' + p.id }], [{ text: t.back, callback_data: 'l:0' }, { text: t.menu, callback_data: 'm' }]] });
    }
    const vars = await loadVariants(p.id);
    if (!vars.length) return out(chat, edit, '<b>' + esc(p.name) + '</b>\n\n' + t.noVariants, { inline_keyboard: [[{ text: t.back, callback_data: 'l:0' }]] });
    if (wa(chat)) {
      const X = w(chat); const vs = vars.slice(0, 40); const btns = []; const lines = [];
      vs.forEach((v, i) => { const n = i + 1; lines.push(subIcon(v.label) + kc(n) + ' ' + esc(v.label) + ' — ' + money(v.price)); btns.push({ text: v.label, callback_data: 'v:' + v.id, n }); });
      const nb = vs.length + 1;
      btns.push({ text: X.back, callback_data: 'l:0', n: nb }, { text: X.mainMenu, callback_data: 'm', n: nb + 1 });
      const txt = ['💎 *KERRY TOPUP — ' + esc(String(p.name).toUpperCase()) + '*', WL, X.packPick, '', ...lines, '', WL, emoNum(nb, X.back), emoNum(nb + 1, X.mainMenu), '', X.packThanks].join('\n');
      const kbw = wkb(btns);
      if (p.image) { const rp = await sendPhotoSmart(chat.chat_id, p.image, txt, kbw); if (rp && rp.ok) return rp; }
      return send(chat.chat_id, txt, kbw);
    }
    if (p.image) {
      const rowsP = vars.slice(0, 40).map((v) => [{ text: v.label + ' · ' + money(v.price), callback_data: 'v:' + v.id }]);
      rowsP.push([{ text: t.back, callback_data: 'l:0' }, { text: t.menu, callback_data: 'm' }]);
      const rp = await sendPhotoSmart(chat.chat_id, p.image, '<b>' + esc(p.name) + '</b>\n' + t.pickVariant, { inline_keyboard: rowsP });
      if (rp && rp.ok) return rp;
    }
    const body = '<b>' + esc(p.name) + '</b>\n' + t.pickVariant;
    const rows = vars.slice(0, 40).map((v) => [{ text: v.label + ' · ' + money(v.price), callback_data: 'v:' + v.id }]);
    rows.push([{ text: t.back, callback_data: 'l:0' }, { text: t.menu, callback_data: 'm' }]);
    return out(chat, edit, body, { inline_keyboard: rows });
  }

  /* ----- identify ----- */
  async function askIdentify(chat, t, then) {
    chat.state = { step: 'ask_id', then: then || null };
    await saveChat(chat);
    return send(chat.chat_id, t.askId);
  }
  async function identify(chat, t, publicId) {
    const { data } = await db.from('profiles').select('id,name').eq('public_id', publicId).maybeSingle();
    if (!data) return send(chat.chat_id, t.idBad);
    chat.user_id = data.id; chat.name = data.name || null;
    const then = chat.state && chat.state.then;
    chat.state = {};
    await saveChat(chat);
    await send(chat.chat_id, fill(t.idOk, { n: esc(chat.name || '') }));
    if (then) return resume(chat, t, then);
    return showMenu(chat, t);
  }
  async function resume(chat, t, then) {
    if (then.kind === 'bal') return showBalance(chat, t);
    if (then.kind === 'ord') return showOrders(chat, t);
    if (then.kind === 'rec') return rcStart(chat, t);
    if (then.kind === 'rw') return showRewards(chat, t);
    if (then.kind === 'rwm') return showMyRewards(chat, t);
    if (then.kind === 'variant') return startVariant(chat, t, then.id);
    if (then.kind === 'calc') return startCalc(chat, t, then.id);
    return showMenu(chat, t);
  }

  const pinPrompt = (chat, t) => {
    const buyAct = !!(chat.state && chat.state.action && chat.state.action.kind === 'buy');
    if (wa(chat) && buyAct) { const X = w(chat); return X.pinTitle + '\n\n' + X.pinBody; }
    return buyAct ? t.askPinBuy : t.askPin;
  };
  async function askPin(chat, t, action) {
    if (chat.locked_until && new Date(chat.locked_until).getTime() > Date.now()) return send(chat.chat_id, fill(t.pinLocked, { m: Math.ceil((new Date(chat.locked_until).getTime() - Date.now()) / 60000) }));
    chat.state = { step: 'pin', action };
    await saveChat(chat);
    return send(chat.chat_id, pinPrompt(chat, t));
  }

  async function onPin(chat, t, msg) {
    const pin = String(msg.text || '').trim();
    try { await api('deleteMessage', { chat_id: chat.chat_id, message_id: msg.message_id }); } catch (_) {}
    if (!/^\d{4}$/.test(pin)) return send(chat.chat_id, pinPrompt(chat, t));
    const action = chat.state.action;
    const r = await checkPin(chat, pin);
    if (!r.ok) {
      if (r.noPin) { chat.state = {}; await saveChat(chat); return send(chat.chat_id, t.noPin, kbMenuOnly(t)); }
      if (r.locked) { chat.state = {}; await saveChat(chat); return send(chat.chat_id, fill(t.pinLocked, { m: r.locked }), kbMenuOnly(t)); }
      await saveChat(chat);
      return send(chat.chat_id, fill(t.pinWrong, { n: r.left }) + '\n' + pinPrompt(chat, t));
    }
    await saveChat(chat);
    if (action.kind === 'bal') { chat.state = {}; await saveChat(chat); return showBalance(chat, t); }
    if (action.kind === 'ord') { chat.state = {}; await saveChat(chat); return showOrders(chat, t); }
    if (action.kind === 'rw') { chat.state = {}; await saveChat(chat); return showRewards(chat, t); }
    if (action.kind === 'rwm') { chat.state = {}; await saveChat(chat); return showMyRewards(chat, t); }
    if (action.kind === 'buy') return executeBuy(chat, t, action.buy);
    chat.state = {}; await saveChat(chat);
    return showMenu(chat, t);
  }

  async function getBalance(uid) {
    const { data } = await db.from('wallets').select('balance').eq('user_id', uid).maybeSingle();
    return Number(data?.balance) || 0;
  }
  async function showBalance(chat, t) {
    return send(chat.chat_id, fill(t.balanceIs, { b: money(await getBalance(chat.user_id)) }), kbMenuOnly(t));
  }
  const stLabel = (t, s) => t['st_' + s] || s;
  async function showOrders(chat, t) {
    const { data } = await db.from('orders').select('order_no,product,variant,status,created_at,price').eq('user_id', chat.user_id).order('created_at', { ascending: false }).limit(8);
    if (!data || !data.length) return send(chat.chat_id, t.noOrders, kbMenuOnly(t));
    const loc = { ht: 'fr-FR', fr: 'fr-FR', en: 'en-GB', es: 'es-ES' }[chat.lang] || 'fr-FR';
    const ico = { terminee: '✅', en_cours: '⏳', annulee: '❌', remboursee: '↩️', echouee: '❌' };
    if (wa(chat)) {
      const X = w(chat);
      const L = [X.ordTitle, WL, ...data.map((o) => (ico[o.status] || '📦') + ' *' + esc(o.order_no || '') + '* · ' + esc(o.product || '') + ' ' + esc(o.variant || '') + ' · ' + esc(lead(stLabel(t, o.status))[1])), '', emoNum(1, X.mainMenu)];
      return send(chat.chat_id, L.join('\n'), wkb([{ text: X.mainMenu, callback_data: 'm', n: 1 }]));
    }
    const lines = data.map((o) => {
      let d = ''; try { d = new Date(o.created_at).toLocaleDateString(loc, { day: 'numeric', month: 'short' }); } catch (_) {}
      return (ico[o.status] || '📦') + ' <b>' + esc(o.product || '') + ' ' + esc(o.variant || '') + '</b>\n' + d + ' · ' + money(o.price || 0);
    });
    const rows = [];
    try {
      const last = data[0];
      const { data: ps } = await db.from('products').select('id,name').eq('name', last.product).limit(1);
      if (ps && ps[0]) { const { data: vs } = await db.from('variants').select('id,label').eq('product_id', ps[0].id).eq('label', last.variant).limit(1); if (vs && vs[0]) rows.push([{ text: t.reorderLast, callback_data: 'v:' + vs[0].id }]); }
    } catch (_) {}
    rows.push([{ text: t.menu, callback_data: 'm' }]);
    return send(chat.chat_id, t.ordersTitle + '\n' + lines.join('\n\n'), { inline_keyboard: rows });
  }

  async function showTutorials(chat, t, edit) {
    const { data } = await db.from('tutorials_v2').select('id,title,video_url,active,order_num').order('order_num', { ascending: true });
    const list = (data || []).filter((x) => x.active !== false && x.video_url);
    if (!list.length) return out(chat, edit, t.tutNone, kbMenuOnly(t));
    const rows = list.slice(0, 40).map((x) => [{ text: String(x.title).slice(0, 60), callback_data: 'tu:' + x.id }]);
    rows.push([{ text: t.menu, callback_data: 'm' }]);
    return out(chat, edit, t.tutTitle, { inline_keyboard: rows });
  }
  async function sendTutorial(chat, t, id) {
    const { data: x } = await db.from('tutorials_v2').select('*').eq('id', id).maybeSingle();
    if (!x || !x.video_url) return showTutorials(chat, t);
    const cap = '<b>' + esc(x.title) + '</b>' + (x.description ? '\n' + esc(String(x.description).slice(0, 800)) : '');
    const direct = /\.(mp4|mov|webm|m4v)(\?|$)/i.test(x.video_url);
    let ok = false;
    if (direct) { const r = await api('sendVideo', { chat_id: chat.chat_id, video: x.video_url, caption: cap, parse_mode: 'HTML', supports_streaming: true, reply_markup: { inline_keyboard: [[{ text: t.tut, callback_data: 'tut' }, { text: t.menu, callback_data: 'm' }]] } }); ok = !!(r && r.ok !== false); }
    if (!ok) return send(chat.chat_id, cap + '\n\n▶️ ' + x.video_url, { inline_keyboard: [[{ text: t.tut, callback_data: 'tut' }, { text: t.menu, callback_data: 'm' }]] });
  }

  /* ----- rechaj wallet ----- */
  async function payInfo() {
    try {
      const { data } = await db.from('site_content').select('content').eq('key', 'payment_settings').maybeSingle();
      const j = JSON.parse(data?.content || '{}');
      return { number: j.number || '42614967', name: j.name || 'CADET VANSKERRY', moncashNumber: String(j.moncashNumber || '').trim(), moncashName: j.moncashName || '' };
    } catch (_) { return { number: '42614967',
    name: 'CADET VANSKERRY', moncashNumber: '', moncashName: '' }; }
  }
  async function newRef() {
    let used = new Set();
    try { const { data } = await db.from('recharge_requests').select('ref').order('created_at', { ascending: false }).limit(3000); used = new Set((data || []).map((r) => String(r.ref))); } catch (_) {}
    let ref; let n = 0;
    do { ref = String(Math.floor(10000 + Math.random() * 90000)); n++; } while (used.has(ref) && n < 60);
    return ref;
  }
  async function rcStart(chat, t, method) {
    if (!chat.user_id) return askIdentify(chat, t, { kind: 'rec' });
    const info = await payInfo();
    // Si MonCash konfigire, kliyan an chwazi metòd la dabò
    if (!method && info.moncashNumber) {
      return send(chat.chat_id, (RC2[chat.lang] || RC2.ht).pick, { inline_keyboard: [[{ text: 'NatCash', callback_data: 'rcm:natcash' }], [{ text: 'MonCash', callback_data: 'rcm:moncash' }], [{ text: t.menu, callback_data: 'm' }]] });
    }
    const isMc = method === 'moncash' && !!info.moncashNumber;
    if (!isMc) {
      const X4 = RC4[chat.lang] || RC4.ht;
      chat.state = { step: 'rc', rc: { step: 'sms', method: 'natcash' } }; await saveChat(chat);
      return rdSend(chat, fill(X4.info, { num: esc(info.number), name: esc(info.name) }), [{ text: t.menu, cb: 'm' }]);
    }
    const ref = await newRef();
    chat.state = { step: 'rc', rc: { step: 'go', ref, method: isMc ? 'moncash' : 'natcash', startMs: Date.now() } }; await saveChat(chat);
    let txt = fill(t.rcInfo, { num: esc(isMc ? info.moncashNumber : info.number), name: esc(isMc ? info.moncashName : info.name), ref });
    if (info.moncashNumber) txt = txt.replace('\n\n', '\n💳 <b>' + (isMc ? 'MonCash' : 'NatCash') + '</b>\n\n');
    return send(chat.chat_id, txt, { inline_keyboard: [[{ text: t.rcSent, callback_data: 'rcgo' }], [{ text: t.menu, callback_data: 'm' }]] });
  }
  async function rcAskAmount(chat, t) {
    const st = chat.state || {};
    if (st.step !== 'rc' || !st.rc) return rcStart(chat, t);
    st.rc.step = 'amount'; chat.state = st; await saveChat(chat);
    return send(chat.chat_id, t.rcAmount);
  }
  async function onRcText(chat, t, msg) {
    const rc = chat.state.rc; const text = String(msg.text || '').trim();
    if (rc.step === 'sms') return rcSmsLookup(chat, t, text);
    if (rc.step === 'amount') {
      const a = parseFloat(text.replace(',', '.'));
      if (!(a > 0)) return send(chat.chat_id, t.rcAmountBad);
      rc.amount = a; rc.step = 'txn'; chat.state = { step: 'rc', rc }; await saveChat(chat);
      return send(chat.chat_id, t.rcTxn);
    }
    if (rc.step === 'txn') {
      const txn = text.replace(/\s+/g, '');
      if (txn.length < (rc.method === 'moncash' ? 6 : 14)) return send(chat.chat_id, t.rcTxnBad);
      const { data: dup } = await db.from('recharge_requests').select('id').eq('txn_id', txn).eq('status', 'approved').maybeSingle();
      if (dup) return send(chat.chat_id, t.rcTxnUsed);
      rc.txn = txn; rc.step = 'photo'; chat.state = { step: 'rc', rc }; await saveChat(chat);
      return send(chat.chat_id, t.rcPhoto);
    }
    return send(chat.chat_id, rc.step === 'photo' ? t.rcPhotoBad : t.rcAmount);
  }
  /* ----- NatCash: TransCode SMS -> montan -> kredi ----- */
  const rcSmsErr = (X4, d) => { const e = d && d.error; return e === 'too_many_attempts' ? fill(X4.many, { m: d.minutes || 15 }) : e === 'manual_review' ? X4.manual : e === 'invalid_txn' ? X4.bad : e === 'used' ? X4.used : e === 'not_found' ? X4.nf : X4.err; };
  async function rcSmsLookup(chat, t, text) {
    const X4 = RC4[chat.lang] || RC4.ht;
    const txn = String(text).replace(/\s+/g, '');
    if (!/^\d{14}$/.test(txn)) return send(chat.chat_id, X4.bad);
    let r; try { r = await db.rpc('bot_peek_sms_deposit', { p_user: chat.user_id, p_txn: txn }); } catch (_) { r = { error: true }; }
    const d = r && r.data;
    if (!d || r.error) return send(chat.chat_id, X4.err);
    if (!d.ok) return send(chat.chat_id, rcSmsErr(X4, d));
    chat.state = { step: 'rc', rc: { step: 'sms_ok', method: 'natcash', txn, amount: Number(d.amount) } }; await saveChat(chat);
    return rdSend(chat, fill(X4.found, { a: money(d.amount) }), [{ text: X4.go, cb: 'rcsok' }, { text: t.menu, cb: 'm' }]);
  }
  async function rcSmsConfirm(chat, t) {
    const X4 = RC4[chat.lang] || RC4.ht; const st = chat.state || {};
    if (st.step !== 'rc' || !st.rc || st.rc.step !== 'sms_ok' || !st.rc.txn) return rcStart(chat, t);
    const rc = st.rc;
    chat.state = {}; await saveChat(chat); // pa kite yo klike de fwa
    let r; try { r = await db.rpc('bot_claim_sms_deposit', { p_user: chat.user_id, p_txn: rc.txn }); } catch (_) { r = { error: true }; }
    const d = r && r.data;
    if (!d || r.error) { chat.state = { step: 'rc', rc }; await saveChat(chat); return rdSend(chat, X4.err, [{ text: X4.go, cb: 'rcsok' }, { text: t.menu, cb: 'm' }]); }
    if (!d.ok) return send(chat.chat_id, rcSmsErr(X4, d), kbMenuOnly(t));
    const amount = Number(d.amount) || 0; let bal = 0; try { bal = await getBalance(chat.user_id); } catch (_) {}
    try { await ntfy('Nouveau recharge (bot)', '👤 ' + (chat.name || '') + '\n💰 HTG ' + amount + '\n🧾 ' + rc.txn + '\n✅ Verifye pa SMS (pa bezwen aksyon)', 'default', 'moneybag'); } catch (_) {}
    if (wa(chat)) { const X = w(chat); return send(chat.chat_id, [X.rcTitle, WL, '💰 *+' + money(amount) + '*', fill(X.rcBal, { b: money(bal) }), '', emoNum(1, X.buyNow), emoNum(2, X.menu), '', X.rcFoot].join('\n'), wkb([{ text: X.buyNow, callback_data: 'l:0', n: 1 }, { text: X.menu, callback_data: 'm', n: 2 }])); }
    return send(chat.chat_id, fill(t.rcApproved, { a: money(amount), b: money(bal) }), { inline_keyboard: [[{ text: t.buyNow, callback_data: 'l:0' }], [{ text: t.menu, callback_data: 'm' }]] });
  }
  async function onRcPhoto(chat, t, msg) {
    const rc = chat.state.rc;
    if (rc.step === 'sms') return send(chat.chat_id, (RC4[chat.lang] || RC4.ht).hint);
    if (rc.step !== 'photo' || !msg.photo || !msg.photo.length) return send(chat.chat_id, t.rcPhotoBad);
    try {
      const best = msg.photo[msg.photo.length - 1];
      const gf = await api('getFile', { file_id: best.file_id });
      const path = gf && gf.result && gf.result.file_path;
      if (!path) throw new Error('getFile');
      const resp = await fetchFn('https://api.telegram.org/file/bot' + token + '/' + path, { method: 'GET' });
      const bytes = new Uint8Array(await resp.arrayBuffer());
      const hb = await crypto.subtle.digest('SHA-256', bytes);
      const hash = Array.from(new Uint8Array(hb)).map((x) => x.toString(16).padStart(2, '0')).join('');
      const { data: dupH } = await db.from('recharge_requests').select('id').eq('receipt_hash', hash).eq('status', 'approved').maybeSingle();
      if (dupH) return send(chat.chat_id, t.rcReceiptUsed);
      const proofPath = chat.user_id + '/' + Date.now() + '_telegram.jpg';
      let stored = null;
      try { const up = await db.storage.from('recharge-proofs').upload(proofPath, bytes, { contentType: 'image/jpeg' }); if (!up.error) stored = proofPath; } catch (_) {}
      // Verifikasyon otomatik (NatCash sèlman — MonCash toujou manyèl)
      const R3 = RC3[chat.lang] || RC3.ht;
      let checks = rc.method === 'moncash' ? { method: 'moncash' } : null; let good = false;
      if (rc.method !== 'moncash' && ocr) {
        await send(chat.chat_id, R3.ver);
        try {
          const ps = await payInfo();
          const o = await ocr(bytes);
          checks = verifyNatcash(o.text, o.confidence, { amount: rc.amount, txn: rc.txn, ref: rc.ref, number: ps.number, startMs: rc.startMs });
          good = natcashAllGood(checks);
        } catch (e) { console.error('ocr-error', String(e && e.message || e)); checks = null; good = false; }
      }
      const rowBase = { user_id: chat.user_id, amount: rc.amount, txn_id: rc.txn, ref: rc.ref, ocr_checks: checks, receipt_hash: hash, proof_url: stored };
      let ins = await db.from('recharge_requests').insert({ ...rowBase, status: good ? 'approved' : 'a_verifier' }).select('id').maybeSingle();
      if (ins.error && ins.error.code === '23505' && good) { good = false; ins = await db.from('recharge_requests').insert({ ...rowBase, status: 'a_verifier' }).select('id').maybeSingle(); }
      if (ins.error) { if (ins.error.code === '23505') return send(chat.chat_id, t.rcTxnUsed, kbMenuOnly(t)); throw ins.error; }
      if (good) {
        let credited = false;
        try {
          const user = await mintUser(chat.user_id);
          const { error } = await user.rpc('kt_wallet_apply', { p_user: chat.user_id, p_delta: rc.amount, p_label: 'Rechaj NatCash', p_type: 'in', p_is_bonus: false, p_txn: rc.txn, p_proof: stored, p_ref: rc.ref, p_is_deposit: true });
          if (error) throw error;
          credited = true;
        } catch (e) {
          console.error('wallet-credit-error', String(e && e.message || e));
          try { if (ins.data && ins.data.id) await db.from('recharge_requests').update({ status: 'a_verifier' }).eq('id', ins.data.id); } catch (_) {}
          try { await ntfy('🛑 Rechaj otomatik pa pase (bot)', '👤 ' + (chat.name || '') + '\n💰 ' + rc.amount + ' HTG\n🧾 ' + rc.txn + '\n❌ ' + String(e && e.message || e).slice(0, 150) + '\nTcheke manyèlman nan Admin.', 'urgent', 'warning'); } catch (_) {}
        }
        good = credited;
      }
      chat.state = {}; await saveChat(chat);
      if (good) {
        try { await ntfy('Nouveau recharge (bot)', '👤 ' + (chat.name || '') + '\n💰 HTG ' + rc.amount + '\n🧾 ' + rc.txn + '\n✅ Verifye otomatikman (pa bezwen aksyon)', 'default', 'moneybag'); } catch (_) {}
        return send(chat.chat_id, fill(R3.ok, { a: money(rc.amount), r: rc.ref }), kbMenuOnly(t));
      }
      try { await ntfy('⏳ Demand Rechaj (bot)', '👤 ' + (chat.name || '') + (rc.method === 'moncash' ? '\n💳 MonCash — verifye manyèlman' : '\n⚠️ Verifikasyon otomatik echwe — gade nan Admin') + '\n💰 ' + rc.amount + ' HTG\n🔖 Referans : ' + rc.ref + '\n🧾 ID Tranzaksyon : ' + rc.txn + '\n📊 A verifier', 'high', 'moneybag'); } catch (_) {}
      return send(chat.chat_id, fill(t.rcDone, { a: money(rc.amount), r: rc.ref }) + (rc.method === 'moncash' ? '' : '\n\n' + R3.manual), kbMenuOnly(t));
    } catch (e) {
      console.error('rc-error', String(e && e.message || e));
      return send(chat.chat_id, t.rcFail, kbMenuOnly(t));
    }
  }

  /* ----- purchase flows ----- */
  function confirmText(t, buy) {
    const L = ['💎 <b>' + esc(buy.pname || '') + (buy.vlabel ? ' ' + esc(buy.vlabel) : '') + '</b>', '━━━━━━━━━━━━'];
    if (buy.player_id) L.push('🎮 ' + t.lblPlayer + ' : <code>' + esc(buy.player_id) + '</code>');
    if (buy.player_name) L.push('✅ ' + t.lblAcct + ' : <b>' + esc(buy.player_name) + '</b>');
    for (const [k, v] of Object.entries(buy.fields || {})) L.push('✉️ ' + esc(k) + ' : ' + esc(v));
    L.push('💰 ' + t.lblTotal + ' : <b>' + money(buy.price) + '</b>', '━━━━━━━━━━━━', t.confirmQ);
    return L.join('\n');
  }
  const confirmKb = (t) => ({ inline_keyboard: [[{ text: t.yes, callback_data: 'ok' }, { text: t.no, callback_data: 'no' }]] });
  function sendConfirm(chat, t, buy) {
    if (!wa(chat)) return send(chat.chat_id, confirmText(t, buy), confirmKb(t));
    const X = w(chat);
    const L = [X.cfTitle, '', fill(X.lProd, { v: esc(baseName(buy.pname) + ' — ' + (buy.vlabel || '')) })];
    if (buy.player_id) L.push(fill(X.lId, { id: esc(buy.player_id) }));
    if (buy.player_name) L.push(fill(X.lName, { n: esc(buy.player_name) }));
    for (const [k, v] of Object.entries(buy.fields || {})) L.push('✉️ ' + esc(k) + ' : ' + esc(v));
    const chg = buy.player_id ? X.oChange : X.oChangeAny;
    L.push(fill(X.lTotal, { pr: money(buy.price) }), '', X.cfQ, '', kc(1) + ' ' + X.oConfirm, kc(2) + ' ' + chg, kc(3) + ' ' + X.oCancel, '', X.cfFoot);
    return send(chat.chat_id, L.join('\n'), wkb([{ text: X.oConfirm, callback_data: 'ok', n: 1 }, { text: chg, callback_data: 'chg', n: 2 }, { text: X.oCancel, callback_data: 'no', n: 3 }]));
  }

  async function startVariant(chat, t, variantId) {
    const f = await findVariantById(variantId);
    if (!f) return showMenu(chat, t);
    const { v, p } = f;
    if (!chat.user_id) return askIdentify(chat, t, { kind: 'variant', id: variantId });
    if (p.type === 'calculator') return startCalc(chat, t, p.id);
    const mode = v.order_mode || 'api_order';
    const buy = { kind: 'variant', variant_id: v.id, product_id: p.id, pname: p.name, vlabel: v.label, price: Number(v.price) };
    const head = fill(t.productPick, { p: esc(p.name), v: esc(v.label), pr: money(v.price) });
    // Gift Card natif: si opsyon an gen konfigirasyon gift card, pa mande Player ID — achte dirèk epi bay PIN lan
    {
      const { data: g0 } = await db.from('gift_card_variant_config').select('variant_id').eq('variant_id', v.id).maybeSingle();
      if (g0) { buy.mode = 'gift'; buy.step = 'confirm'; chat.state = { step: 'buy', buy }; await saveChat(chat); return sendConfirm(chat, t, buy); }
    }
    if (p.type === 'api_topup' && mode !== 'api_pin') {
      buy.mode = 'api'; buy.step = 'player';
      chat.state = { step: 'buy', buy }; await saveChat(chat);
      if (wa(chat)) { const X = w(chat); const bn = baseName(p.name); const cap = ['💎 *KERRY TOPUP — ' + esc(bn.toUpperCase()) + '*', WL, fill(X.idPicked, { v: esc(v.label) }), fill(X.price, { pr: money(v.price) }), '', X.idGo, fill(X.idAsk, { p: esc(bn) }), '', X.idEg, '', X.idWarn, '', X.idHow, WL, X.idTag].join('\n'); return sendIdGuide(chat, cap); }
      return sendIdGuide(chat, head + '\n\n' + t.askPlayer + '\n\n' + (ID_HOW[Object.keys(T).find((k) => T[k] === t)] || ID_HOW.ht));
    }
    if (p.type === 'form') {
      const fields = (p.form_fields || []);
      buy.mode = 'form'; buy.fields = {}; buy.idx = 0; buy.step = 'field';
      if (!fields.length) { buy.step = 'confirm'; chat.state = { step: 'buy', buy }; await saveChat(chat); return sendConfirm(chat, t, buy); }
      chat.state = { step: 'buy', buy }; await saveChat(chat);
      return send(chat.chat_id, head + '\n\n' + fill(t.askField, { f: esc(fieldLabel(fields[0])) }));
    }
    if (isPinProduct(p)) {
      buy.mode = mode === 'api_pin' ? 'api_pin' : 'pin'; buy.step = 'confirm';
      const { data: g } = await db.from('gift_card_variant_config').select('variant_id').eq('variant_id', v.id).maybeSingle();
      if (g) buy.mode = 'gift';
      chat.state = { step: 'buy', buy }; await saveChat(chat);
      return sendConfirm(chat, t, buy);
    }
    return send(chat.chat_id, t.notOnBot, { inline_keyboard: [[{ text: t.buy, url: SITE }], [{ text: t.menu, callback_data: 'm' }]] });
  }

  async function startCalc(chat, t, pid) {
    if (!chat.user_id) return askIdentify(chat, t, { kind: 'calc', id: pid });
    const { data: p } = await db.from('products').select('id,name,active').eq('id', pid).maybeSingle();
    const c = await loadCalc(pid);
    if (!p || p.active === false || !c) return showMenu(chat, t);
    const buy = { kind: 'calc',
    mode: 'calc', product_id: pid, pname: p.name, fields: {}, idx: 0, step: c.fields.length ? 'field' : 'amount' };
    chat.state = { step: 'buy', buy }; await saveChat(chat);
    if (buy.step === 'field') return send(chat.chat_id, '<b>' + esc(p.name) + '</b>\n' + fill(t.askField, { f: esc(fieldLabel(c.fields[0])) }));
    return send(chat.chat_id, '<b>' + esc(p.name) + '</b>\n' + fill(t.askAmount, { a: c.min, b: c.max }));
  }

  async function onBuyText(chat, t, msg) {
    const buy = chat.state.buy; const text = String(msg.text || '').trim();
    if (!text) return;
    if (buy.mode === 'api' && buy.step === 'player') {
      buy.player_id = text.replace(/\s+/g, '');
      const f = await findVariantById(buy.variant_id);
      if (f && f.v.requires_server_id && !f.v.fixed_server_id) { buy.step = 'server'; chat.state = { step: 'buy', buy }; await saveChat(chat); return send(chat.chat_id, t.askServer); }
      return verifyPlayer(chat, t, buy, f);
    }
    if (buy.mode === 'api' && buy.step === 'server') {
      buy.server_id = text.replace(/\s+/g, '');
      return verifyPlayer(chat, t, buy, await findVariantById(buy.variant_id));
    }
    if (buy.step === 'field') {
      let fields;
      if (buy.mode === 'form') { const f = await findVariantById(buy.variant_id); fields = f?.p.form_fields || []; }
      else { fields = (await loadCalc(buy.product_id))?.fields || []; }
      buy.fields[fieldLabel(fields[buy.idx])] = text; buy.idx++;
      if (buy.idx < fields.length) { chat.state = { step: 'buy', buy }; await saveChat(chat); return send(chat.chat_id, fill(t.askField, { f: esc(fieldLabel(fields[buy.idx])) })); }
      if (buy.mode === 'calc') { const c = await loadCalc(buy.product_id); buy.step = 'amount'; chat.state = { step: 'buy', buy }; await saveChat(chat); return send(chat.chat_id, fill(t.askAmount, { a: c.min, b: c.max })); }
      buy.step = 'confirm'; chat.state = { step: 'buy', buy }; await saveChat(chat);
      return sendConfirm(chat, t, buy);
    }
    if (buy.step === 'amount') {
      const c = await loadCalc(buy.product_id); const amt = parseFloat(text.replace(',', '.'));
      if (!(amt >= c.min && amt <= c.max)) return send(chat.chat_id, fill(t.amountBad, { a: c.min, b: c.max }));
      buy.amount = amt; buy.price = Math.round((amt + feeFor(c, amt)) * c.taux); buy.vlabel = amt + ' $'; buy.step = 'confirm';
      chat.state = { step: 'buy', buy }; await saveChat(chat);
      return sendConfirm(chat, t, buy);
    }
    return send(chat.chat_id, t.confirmQ, confirmKb(t));
  }

  async function verifyPlayer(chat, t, buy, f) {
    try {
      const user = await mintUser(chat.user_id);
      const { data, error } = await user.functions.invoke('partner-verify', { body: { partner_product_id: f.v.partner_product_id, player_id: buy.player_id, server_id: buy.server_id || f.v.fixed_server_id || undefined } });
      if (error || !data || data.error || data.valid === false || !data.name) throw new Error('verify');
      buy.player_name = data.name; buy.step = 'confirm';
      chat.state = { step: 'buy', buy }; await saveChat(chat);
      return sendConfirm(chat, t, buy);
    } catch (_) {
      buy.step = 'player'; chat.state = { step: 'buy', buy }; await saveChat(chat);
      return send(chat.chat_id, t.playerBad + '\n' + t.askPlayer);
    }
  }

  function orderCard(t, chat, buy, done, orderNo, pin, bal) {
    const L = [t.succTitle, '', '💎 <b>' + esc(buy.pname) + ' ' + esc(buy.vlabel) + '</b>'];
    if (buy.player_name || buy.player_id) L.push('🎮 ' + (buy.player_name ? esc(buy.player_name) : '') + (buy.player_name && buy.player_id ? ' · ' : '') + (buy.player_id ? esc(buy.player_id) : ''));
    for (const [k, v] of Object.entries(buy.fields || {})) L.push('✉️ ' + esc(k) + ' : ' + esc(v));
    L.push('━━━━━━━━━━━━', fill(t.paid, { p: money(buy.price) }), fill(t.balL, { b: money(bal) }));
    if (!done) L.push('⏳ ' + stLabel(t, 'en_cours').replace(/^⏳\s*/, ''));
    L.push('🆔 <code>' + esc(orderNo || '') + '</code>');
    if (pin) L.push('', fill(t.pinCode, { c: esc(pin) }));
    if (!done) L.push('', t.pendNote);
    L.push('', t.thanks);
    return L.join('\n');
  }

  async function rwData(uid) {
    const [pg, pr, vs] = await Promise.all([
      db.from('reward_programs').select('*').eq('active', true),
      db.from('reward_progress').select('program_id,count').eq('user_id', uid),
      db.from('variants').select('id,label,equivalence_group').limit(3000),
    ]);
    const cnt = {}; (pr.data || []).forEach((r) => { cnt[r.program_id] = Number(r.count) || 0; });
    const vm = {}; (vs.data || []).forEach((v) => { vm[v.id] = v; });
    return { progs: pg.data || [], cnt, vm };
  }
  async function showRewards(chat, t, edit) {
    if (!chat.user_id) return askIdentify(chat, t, { kind: 'rw' });
    const { progs, cnt, vm } = await rwData(chat.user_id);
    if (!progs.length) return out(chat, edit, t.rwTitle + '\n' + t.rwNone, { inline_keyboard: [[{ text: t.rwMine, callback_data: 'rwm' }], [{ text: t.menu, callback_data: 'm' }]] });
    const L = [t.rwTitle]; const btns = [];
    for (const p of progs) {
      const need = Number(p.purchases_required) || 1; const c = Math.min(cnt[p.id] || 0, need);
      const filled = Math.round((c / need) * 10);
      const v = vm[p.variant_id]; const r = vm[p.reward_variant_id];
      L.push('💎 <b>' + esc(v ? v.label : '?') + '</b> → 🎁 <b>' + esc(r ? r.label : '?') + '</b>');
      L.push('▰'.repeat(filled) + '▱'.repeat(10 - filled) + '  ' + c + '/' + need);
      if (c >= need) { L.push(t.rwReady); btns.push([{ text: t.rwAsk + ' · ' + (r ? r.label : ''), callback_data: 'rwr:' + p.id }]); }
      else L.push(fill(t.rwLeft, { n: need - c }));
      L.push('');
    }
    btns.push([{ text: t.rwMine, callback_data: 'rwm' }]); btns.push([{ text: t.menu, callback_data: 'm' }]);
    return out(chat, edit, L.join('\n'), { inline_keyboard: btns });
  }
  async function showMyRewards(chat, t, edit) {
    if (!chat.user_id) return askIdentify(chat, t, { kind: 'rwm' });
    const [cl, pd, vs] = await Promise.all([
      db.from('reward_claims').select('variant_id,pin_code,created_at').eq('user_id', chat.user_id).order('created_at', { ascending: false }).limit(10),
      db.from('reward_pending').select('id').eq('user_id', chat.user_id).eq('fulfilled', false),
      db.from('variants').select('id,label').limit(3000),
    ]);
    const vm = {}; (vs.data || []).forEach((v) => { vm[v.id] = v.label; });
    const L = [t.rwMineTitle];
    const claims = cl.data || []; const wait = (pd.data || []).length;
    if (wait) L.push(fill(t.rwWait, { n: wait }), '');
    if (!claims.length && !wait) L.push(t.rwMineNone);
    for (const c of claims) L.push('🎁 <b>' + esc(vm[c.variant_id] || '') + '</b>\n' + t.rwCode + ' : <code>' + esc(c.pin_code || '') + '</code>\n');
    return out(chat, edit, L.join('\n'), { inline_keyboard: [[{ text: t.back, callback_data: 'rw' }, { text: t.menu, callback_data: 'm' }]] });
  }
  async function requestRewardBot(chat, t, pid, edit) {
    if (!chat.user_id) return askIdentify(chat, t, { kind: 'rw' });
    const { data: p } = await db.from('reward_programs').select('*').eq('id', pid).eq('active', true).maybeSingle();
    const { data: pr } = await db.from('reward_progress').select('count').eq('user_id', chat.user_id).eq('program_id', pid).maybeSingle();
    if (!p || (Number(pr && pr.count) || 0) < Number(p.purchases_required)) return out(chat, edit, t.rwNotYet, { inline_keyboard: [[{ text: t.back, callback_data: 'rw' }]] });
    const up = await db.from('reward_progress').upsert({ user_id: chat.user_id, program_id: pid, count: 0, updated_at: new Date().toISOString() });
    if (up.error) return out(chat, edit, t.orderFail, kbMenuOnly(t));
    await db.from('reward_pending').insert({ user_id: chat.user_id, program_id: pid, fulfilled: false });
    try { await ntfy('🎁 Demand Rekonpans (Telegram)', '👤 Kliyan : ' + (chat.name || '') + '\n🎯 Rekonpans mande — ale nan Admin → Demande Rekonpans pou antre yon kòd.', 'high', 'gift'); } catch (_) {}
    return out(chat, edit, t.rwSent, { inline_keyboard: [[{ text: t.rwMine, callback_data: 'rwm' }, { text: t.menu, callback_data: 'm' }]] });
  }
  async function bumpReward(uid, variantId, user) {
    try {
      const { progs, vm } = await rwData(uid);
      const grp = vm[variantId] && vm[variantId].equivalence_group;
      for (const p of progs) {
        const pv = vm[p.variant_id];
        if (!(p.variant_id === variantId || (grp && pv && pv.equivalence_group === grp))) continue;
        let r = await user.rpc('increment_reward_progress', { p_user_id: uid, p_program_id: p.id });
        if (r.error) r = await db.rpc('increment_reward_progress', { p_user_id: uid, p_program_id: p.id });
        if (r.error) { try { await ntfy('⚠️ Erè Reward (bot)', r.error.message, 'high', 'warning'); } catch (_) {} }
      }
    } catch (_) {}
  }
  async function executeBuy(chat, t, buy) {
    chat.state = {}; await saveChat(chat);
    try {
      if (!wa(chat)) send(chat.chat_id, t.wait);
      const [bal0, user] = await Promise.all([getBalance(chat.user_id), mintUser(chat.user_id)]);
      if (bal0 < buy.price) return send(chat.chat_id, fill(t.insufficient, { h: money(bal0), n: money(buy.price) }), { inline_keyboard: [[{ text: t.rechargeNow, callback_data: 'rec' }], [{ text: t.menu, callback_data: 'm' }]] });
      if (wa(chat)) await waProcessing(chat, buy);
      let order = null; let done = false; let pin = null; let orderNo = null;
      if (buy.mode === 'api' || buy.mode === 'api_pin') {
        orderNo = 'KT-' + Math.random().toString(36).slice(2, 10).toUpperCase();
        const row = { order_no: orderNo, user_id: chat.user_id, type: buy.mode === 'api' ? 'api_topup' : 'pin',
    status: 'en_cours', product: buy.pname, variant: buy.vlabel, price: buy.price, player_id: buy.player_id || null, server_id: buy.server_id || null, player_name: buy.player_name || null };
        const ins = await user.from('orders').insert(row).select().single();
        if (ins.error || !ins.data) throw new Error('insert');
        const body = { local_product_id: buy.variant_id, local_order_id: ins.data.id, quantity: 1 };
        if (buy.mode === 'api') { body.player_id = buy.player_id; if (buy.server_id) body.server_id = buy.server_id; }
        const { data, error } = await user.functions.invoke('partner-order', { body });
        if (error || !data || data.error) throw new Error('partner');
        done = data.order?.status === 'completed';
        pin = data.order?.pin || data.order?.code || data.pin || data.code || null;
        if (done) await user.from('orders').update({ status: 'terminee', ...(pin ? { pin_code: pin } : {}) }).eq('id', ins.data.id);
        order = ins.data;
      } else if (buy.mode === 'pin') {
        const { data, error } = await user.rpc('purchase_pin_secure', { p_variant_id: buy.variant_id });
        if (error) throw new Error('pin');
        done = data.status !== 'en_cours'; pin = data.pin_code || null; orderNo = data.order_no;
      } else if (buy.mode === 'gift') {
        const { data, error } = await user.rpc('purchase_gift_card_secure', { p_variant_id: buy.variant_id });
        if (error) throw new Error('gift');
        done = true; pin = data.pin_code || data.pin || null; orderNo = data.order_no;
      } else if (buy.mode === 'form') {
        const { data, error } = await user.rpc('create_form_order_secure', { p_variant_id: buy.variant_id, p_fields: buy.fields || {} });
        if (error) throw new Error('form');
        orderNo = data.order_no;
      } else if (buy.mode === 'calc') {
        const { data, error } = await user.rpc('create_manual_order_secure', { p_product_id: buy.product_id, p_amount_usd: buy.amount, p_fields: buy.fields || {} });
        if (error) throw new Error('calc');
        orderNo = data.order_no;
      }
      if (buy.mode !== 'calc' && buy.variant_id) await bumpReward(chat.user_id, buy.variant_id, user);
      const bal = await getBalance(chat.user_id);
      let msg = orderCard(t, chat, buy, done, orderNo, pin, bal);
      try { await ntfy('🛒 Nouvelle commande (Telegram)', '👤 ' + (chat.name || '') + '\n📦 ' + buy.pname + '\n🎯 ' + buy.vlabel + '\n💰 HTG ' + buy.price + (buy.player_id ? '\n🎮 Player ID : ' + buy.player_id : '') + (buy.player_name ? '\n✅ Non kont : ' + buy.player_name : '') + '\n📊 ' + (done ? 'Terminée' : 'En cours') + '\n🆔 #' + (orderNo || ''), 'high', 'shopping_cart'); } catch (_) {}
      if (wa(chat)) return waDone(chat, buy, done, orderNo, pin);
      const again = buy.mode === 'calc' ? { text: t.reorder, callback_data: 'cx:' + buy.product_id } : { text: t.reorder, callback_data: 'v:' + buy.variant_id };
      await send(chat.chat_id, msg, { inline_keyboard: [[again, { text: t.orders, callback_data: 'ord' }], [{ text: t.menu, callback_data: 'm' }]] });
      // Kòd la nan yon mesaj apa (peze l pou kopye)
      if (pin) await send(chat.chat_id, '<code>' + esc(pin) + '</code>');
      if (pin && buy.mode === 'gift') await send(chat.chat_id, redeemMsg(chat.lang));
      return;
    } catch (_) {
      if (wa(chat)) return waFail(chat, buy);
      return send(chat.chat_id, t.orderFail, kbMenuOnly(t));
    }
  }
  const waBuyLines = (X, buy) => { const L = [fill(X.lProd, { v: esc(baseName(buy.pname) + ' — ' + (buy.vlabel || '')) })]; if (buy.player_id) L.push(fill(X.lId, { id: esc(buy.player_id) })); if (buy.player_name) L.push(fill(X.lName, { n: esc(buy.player_name) })); for (const [k, v] of Object.entries(buy.fields || {})) L.push('✉️ ' + esc(k) + ' : ' + esc(v)); return L; };
  async function waProcessing(chat, buy) {
    const X = w(chat);
    return send(chat.chat_id, [X.procTitle, '', X.procOk, '', ...waBuyLines(X, buy), fill(X.lPaidTotal, { pr: money(buy.price) }), '', X.procBody].join('\n'));
  }
  async function waDone(chat, buy, done, orderNo, pin) {
    const X = w(chat);
    const L = [done ? X.doneTitle : X.pendTitle, '', done ? X.doneBody : X.pendBody, '', ...waBuyLines(X, buy), fill(X.paid, { pr: money(buy.price) }), done ? X.stDone : X.stPend];
    if (orderNo) L.push(fill(X.orderNo, { n: esc(orderNo) }));
    if (pin) L.push(fill(X.pinLine, { c: esc(pin) }));
    const again = buy.mode === 'calc' ? 'cx:' + buy.product_id : 'v:' + buy.variant_id;
    L.push('', X.thanks, '', emoNum(1, X.oAgain), emoNum(2, X.oOrders), emoNum(3, X.mainMenu));
    await send(chat.chat_id, L.join('\n'), wkb([{ text: X.oAgain, callback_data: again, n: 1 }, { text: X.oOrders, callback_data: 'ord', n: 2 }, { text: X.mainMenu, callback_data: 'm', n: 3 }]));
    // Kòd la nan yon mesaj apa, tèks sèlman, pou kliyan an ka kopye l fasil
    if (pin) await send(chat.chat_id, '\u2063RAW\u2063' + pin);
    if (pin && buy.mode === 'gift') await send(chat.chat_id, redeemMsg(chat.lang));
  }
  async function waFail(chat, buy) {
    const X = w(chat);
    chat.state = { step: 'buy', buy: { ...buy, step: 'confirm' } }; await saveChat(chat);
    return send(chat.chat_id, [X.failTitle, '', X.failBody, '', kc(1) + ' ' + X.oRetry, kc(2) + ' ' + X.mainMenu, kc(3) + ' ' + X.oSupport].join('\n'), wkb([{ text: X.oRetry, callback_data: 'rt', n: 1 }, { text: X.mainMenu, callback_data: 'm', n: 2 }, { text: X.oSupport, callback_data: 'hum', n: 3 }]));
  }

  async function showSettings(chat, t, edit) {
    if (!chat.user_id) return showMenu(chat, t, edit);
    return out(chat, edit, t.setTitle, { inline_keyboard: [[{ text: t.myAcct, callback_data: 'acc' }, { text: t.lang, callback_data: 'g' }], [{ text: t.outBtn, callback_data: 'out' }, { text: t.menu, callback_data: 'm' }]] });
  }
  function showHelp(chat, t, edit) {
    return out(chat, edit, t.helpTxt, { inline_keyboard: [[{ text: t.buy, url: SITE }], [{ text: t.waBtn, url: WA_LINK }], [{ text: t.human, callback_data: 'hum' }], [{ text: t.menu, callback_data: 'm' }]] });
  }

  /* ----- free text (IA + règ) ----- */
  async function understand(text, lang) {
    const fast = (() => {
      const n = norm(text);
      if (['menu', 'start', 'meni', 'accueil'].includes(n)) return { intent: 'menu' };
      return null;
    })();
    if (fast) return fast;
    try {
      const r = await groq([
        { role: 'system',
    content: 'You classify customer messages for Kerry Topup, a Haitian shop selling Free Fire diamonds, passes and gift cards. Customers write in Haitian Creole, French, English or Spanish. Reply ONLY with JSON: {"intent": one of ["menu","products","buy","price","balance","recharge","orders","human","greeting","question","other"], "product": string or "", "variant": string or "", "answer": string}. "buy" = wants to purchase; "price" = asks a price; put the product name and package/option text (e.g. "100+10", "310 diamonds") in product/variant. For "question", write a short helpful "answer" in the customer\'s language ONLY using general knowledge about how the shop works (buying on kerrytopup.com or this bot, paying with wallet, PIN). NEVER invent prices, delivery times, balances or order status; if unsure, tell them to press the human button. Never ask for passwords.' },
        { role: 'user', content: String(text).slice(0, 500) },
      ]);
      const j = JSON.parse(r);
      return { intent: j.intent || 'other', product: j.product || '', variant: j.variant || '', answer: j.answer || '' };
    } catch (e) {
      try { console.error('groq-error', String(e && e.message || e)); } catch (_) {}
      return { intent: 'other' };
    }
  }

  async function findOption(pq, vq) {
    const products = await loadProducts();
    const nv = norm(vq), np = norm(pq);
    let cands = products;
    if (np) { const m = products.filter((p) => norm(p.name).includes(np) || np.includes(norm(p.name))); if (m.length) cands = m; }
    const found = [];
    for (const p of cands) {
      if (p.type === 'calculator') { if (np && (norm(p.name).includes(np) || np.includes(norm(p.name)))) found.push({ p, v: null }); continue; }
      const vars = await loadVariants(p.id);
      for (const v of vars) { const l = norm(v.label); if (nv && l && (l === nv || l.includes(nv) || nv.includes(l))) found.push({ p, v }); }
      if (!nv && np && vars.length && cands.length === 1) found.push({ p, v: null });
    }
    return found;
  }

  /* Rekonesans san IA: chif pake a (egz. 100+10) + non pwodwi si moun nan site l */
  const keyOf = (str) => { const n = norm(str); const m = n.match(/\d+\+\d+/) || n.match(/\d{2,}/); return m ? m[0] : null; };
  async function matchByText(text) {
    const nt = norm(text);
    const keys = nt.match(/\d+\+\d+/g) || nt.match(/\d{2,}/g);
    if (!keys || /^\d{8}$/.test(String(text).trim())) return null;
    const products = await loadProducts();
    const pmap = new Map(products.map((p) => [p.id, p]));
    const { data } = await db.from('variants').select('id,product_id,label,price').limit(2000);
    let found = (data || []).filter((v) => pmap.has(v.product_id) && keys.includes(keyOf(v.label))).map((v) => ({ p: pmap.get(v.product_id), v }));
    if (!found.length) return null;
    const mentioned = found.filter((o) => { const pn = norm(String(o.p.name).replace(/\(.*?\)/g, '')); return pn.length >= 3 && nt.includes(pn); });
    if (mentioned.length) found = mentioned;
    found.price = /konbyen|combien|howmuch|cuanto|cuánto|\bpri\b|prix|price|precio/i.test(String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
    return found;
  }

  const ruleIntent = (text) => {
    const n = String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (/(balans|balance|solde|saldo|konbyen kob|combien d.argent|how much money|cuanto dinero)/.test(n)) return 'balance';
    if (/(komand mwen|kommand mwen|mes commandes|my orders|mis pedidos|dernye komand|dènye kòmand)/.test(n)) return 'orders';
    if (/(rechaj|recharge|depo|deposit|recargar|peye|payer|paiement|paye|pay|pagar|how to pay|kijan pou peye)/.test(n)) return 'recharge';
    if (/(pale ak yon moun|yon moun|personne|human|agent|une personne|una persona|asistans)/.test(n)) return 'human';
    if (/(pwodwi|produits|products|productos)/.test(n)) return 'products';
    if (/(top ?up|top-up|achte|acheter|buy|comprar|kerry ?top)/.test(n)) return 'want';
    if (n.length <= 30) {
      if (/^(menu|meni|akey|accueil|inicio|start|home|menuprincipal)$/.test(n)) return 'menu';
      if (/(paramet|settings?|ajustes|configuration|konfigirasyon|\blangue?\b|language|idioma|chanjelang|changerlalangue)/.test(n)) return 'settings';
      if (/(rekonpans|recompens|rewards?|recompensa)/.test(n)) return 'rewards';
      if (/(tutoryel|tutoriel|tutorial|videyo)/.test(n)) return 'tut';
      if (/^(ed|aide|help|ayuda|assistance|asistans|sos)$/.test(n)) return 'help';
    }
    return null;
  };
  async function mentionedProducts(text) {
    const nt = norm(text);
    const list = await loadProducts();
    const base = (p) => norm(String(p.name).replace(/\(.*?\)/g, ''));
    const hit = list.filter((p) => { const pn = base(p); return pn.length >= 4 && nt.includes(pn); });
    if (!hit.length) return hit;
    const keys = hit.map(base);
    return list.filter((p) => hit.includes(p) || keys.some((k) => norm(p.name).startsWith(k)));
  }

  /* Kliyan di li vle achte/topup san li pa di ki pwodwi: asistan an poze kesyon an */
  async function wantFlow(chat, t, text) {
    const a = A[chat.lang] || A.ht;
    if (chat.isNew) { chat.isNew = false; await saveChat(chat); await showMenu(chat, t); }
    const q = esc(String(text).replace(/\s+/g, ' ').trim().slice(0, 80));
    return send(chat.chat_id, fill(a.want, { q }), { inline_keyboard: [[{ text: t.products, callback_data: 'l:0' }], [{ text: t.menu, callback_data: 'm' }]] });
  }
  /* Plizye pwodwi koresponn (egz. Free Fire N/A, Free Fire Europe): lis + kat ak foto */
  async function sendProductChoices(chat, t, list) {
    const a = A[chat.lang] || A.ht;
    const names = list.slice(0, 20).map((p) => '• ' + esc(p.name)).join('\n');
    if (wa(chat)) {
      const X = w(chat); const btns = []; const lines = [];
      list.slice(0, 20).forEach((p, i) => { const n = i + 1; lines.push(kc(n) + ' ' + esc(p.name)); btns.push({ text: p.name, callback_data: 'p:' + p.id, n }); });
      btns.push({ text: X.backMenu, callback_data: 'm', n: 0 });
      return send(chat.chat_id, [a.many, '', ...lines, '', kc(0) + ' ' + X.backMenu, '', X.pickProd].join('\n'), wkb(btns));
    }
    await clearCards(chat, null);
    const ids = [];
    const h = await send(chat.chat_id, a.many + '\n\n' + names + '\n\n' + a.pickOne);
    if (h && h.result) ids.push(h.result.message_id);
    for (const p of list.slice(0, CARDS_PER_PAGE)) {
      const cap = ((p.icon && String(p.icon).length <= 4) ? p.icon + ' ' : '') + '<b>' + esc(p.name) + '</b>';
      const kb = { inline_keyboard: [[{ text: t.viewBtn, callback_data: 'p:' + p.id }]] };
      let r = p.image ? await sendPhotoSmart(chat.chat_id, p.image, cap, kb) : { ok: false };
      if (!r || !r.ok) r = await send(chat.chat_id, cap, kb);
      if (r && r.result) ids.push(r.result.message_id);
    }
    const n = await send(chat.chat_id, '👆', { inline_keyboard: [[{ text: t.menu, callback_data: 'm' }]] });
    if (n && n.result) ids.push(n.result.message_id);
    chat.state = { ...(chat.state || {}), cards: ids }; await saveChat(chat);
  }

  async function onFreeText(chat, t, msg) {
    const text = String(msg.text || '').trim();
    if (/^\d{8}$/.test(text)) return identify(chat, t, text);
    { const pm = text.replace(/\s/g, '').toUpperCase().match(PIN_RE); if (pm) { chat.state = { step: 'rd', rd: { step: 'pin' } }; return rdPin(chat, t, pm[0], msg); } }
    if (text.length <= 40 && /\b(redeem|redim|reclame|reclamer|canjear|canje)\b/i.test(text)) return redeemStart(chat, t);
    const dm = await matchByText(text);
    if (dm) {
      if (dm.length === 1) {
        const { p, v } = dm[0];
        if (dm.price) return send(chat.chat_id, fill(t.productPick, { p: esc(p.name), v: esc(v.label), pr: money(v.price) }), { inline_keyboard: [[{ text: t.yes, callback_data: 'v:' + v.id }], [{ text: t.menu, callback_data: 'm' }]] });
        return startVariant(chat, t, v.id);
      }
      return send(chat.chat_id, t.pickVariant, { inline_keyboard: [...dm.slice(0, 10).map((o) => [{ text: o.p.name + ' · ' + o.v.label + ' · ' + money(o.v.price), callback_data: 'v:' + o.v.id }]), [{ text: t.menu, callback_data: 'm' }]] });
    }
    let rp = await mentionedProducts(text);
    if (!rp.length && /(diamant|diamond|dyaman|diamon|💎)/i.test(text)) { try { rp = (await loadProducts()).filter((p) => norm(p.name).includes('freefire')); } catch (_) {} }
    if (rp.length > 1) {
      // Kliyan an presize non egzak la (egz. "free fire N A") -> pwodwi sa a dirèkteman
      const nt1 = norm(text);
      const ex = rp.filter((p) => /\(.*?\)/.test(p.name) && nt1.includes(norm(p.name))).sort((x, y) => norm(y.name).length - norm(x.name).length);
      if (ex.length && (ex.length === 1 || norm(ex[0].name).length > norm(ex[1].name).length)) {
        await send(chat.chat_id, (A[chat.lang] || A.ht).precise);
        return showProduct(chat, t, ex[0].id);
      }
      return sendProductChoices(chat, t, rp);
    }
    if (rp.length === 1) return showProduct(chat, t, rp[0].id);
    const ri = ruleIntent(text);
    if (ri === 'balance') return chat.user_id ? showBalance(chat, t) : askIdentify(chat, t, { kind: 'bal' });
    if (ri === 'orders') return chat.user_id ? showOrders(chat, t) : askIdentify(chat, t, { kind: 'ord' });
    if (ri === 'recharge') return rcStart(chat, t);
    if (ri === 'human') return human(chat, t, text);
    if (ri === 'products') return listProducts(chat, t, 0);
    if (ri === 'want') return wantFlow(chat, t, text);
    if (ri === 'menu') return showMenu(chat, t);
    if (ri === 'settings') return showSettings(chat, t);
    if (ri === 'rewards') return showRewards(chat, t);
    if (ri === 'tut') return showTutorials(chat, t);
    if (ri === 'help') return showHelp(chat, t);
    const u = await understand(text, chat.lang);
    switch (u.intent) {
      case 'menu': case 'greeting': return showMenu(chat, t);
      case 'products': return listProducts(chat, t, 0);
      case 'balance': return chat.user_id ? showBalance(chat, t) : askIdentify(chat, t, { kind: 'bal' });
      case 'orders': return chat.user_id ? showOrders(chat, t) : askIdentify(chat, t, { kind: 'ord' });
      case 'recharge': return rcStart(chat, t);
      case 'human': return human(chat, t, text);
      case 'buy': case 'price': {
        const opts = await findOption(u.product, u.variant);
        if (opts.length === 1 && opts[0].v) {
          const { p, v } = opts[0];
          if (u.intent === 'price') return send(chat.chat_id, fill(t.productPick, { p: esc(p.name), v: esc(v.label), pr: money(v.price) }), { inline_keyboard: [[{ text: t.yes, callback_data: 'v:' + v.id }], [{ text: t.menu, callback_data: 'm' }]] });
          return startVariant(chat, t, v.id);
        }
        if (opts.length === 1 && !opts[0].v) return showProduct(chat, t, opts[0].p.id);
        if (opts.length > 1) return send(chat.chat_id, t.pickVariant, { inline_keyboard: [...opts.slice(0, 8).map((o) => [{ text: o.p.name + (o.v ? ' · ' + o.v.label + ' · ' + money(o.v.price) : ''), callback_data: o.v ? 'v:' + o.v.id : 'p:' + o.p.id }]), [{ text: t.menu, callback_data: 'm' }]] });
        return listProducts(chat, t, 0);
      }
      case 'question': if (u.answer) return send(chat.chat_id, esc(u.answer), kbMenu(t)); return send(chat.chat_id, t.notSure, kbWithWa(t));
      default: return send(chat.chat_id, t.notSure, kbWithWa(t));
    }
  }

  /* ----- Redeem Gift Card nan bot ----- */
  const rdX = (chat) => RD[chat.lang] || RD.ht;
  // Telegram: bouton inline. WhatsApp: opsyon nimerote nan tèks la.
  function rdSend(chat, text, items) {
    if (wa(chat)) {
      return send(chat.chat_id, [text, '', ...items.map((b, i) => emoNum(i + 1, b.text))].join('\n'), wkb(items.map((b, i) => ({ text: b.text, callback_data: b.cb, n: i + 1 }))));
    }
    return send(chat.chat_id, text, { inline_keyboard: items.map((b) => [{ text: b.text, callback_data: b.cb }]) });
  }
  const rdBack = (X) => [{ text: X.menuBack, cb: 'm' }];
  // Chak kliyan gen pwòp idantifyan li pou limit "move eseye" a (pa pataje IP sèvè bot la)
  async function rdFn(chat, name, body) {
    const headers = { 'x-forwarded-for': 'bot-' + chat.chat_id };
    let cli = db;
    if (chat.user_id) { try { cli = await mintUser(chat.user_id); } catch (_) {} }
    try {
      const { data, error } = await cli.functions.invoke(name, { body, headers });
      if (error && !data) {
        let b = null; try { if (error.context && typeof error.context.json === 'function') b = await error.context.json(); } catch (_) {}
        if (b) return { data: b, status: error.context && error.context.status };
        return { err: true };
      }
      return { data };
    } catch (_) { return { err: true }; }
  }
  async function redeemStart(chat, t, edit) {
    const X = rdX(chat);
    chat.state = { step: 'rd', rd: { step: 'pin' } }; await saveChat(chat);
    return rdSend(chat, X.askPin, rdBack(X));
  }
  async function rdPin(chat, t, code, msg) {
    const X = rdX(chat);
    // Pa kite kòd la nan chat Telegram la (sa pa posib sou WhatsApp)
    if (!wa(chat) && msg && msg.message_id) { try { await api('deleteMessage', { chat_id: chat.chat_id, message_id: msg.message_id }); } catch (_) {} }
    const r = await rdFn(chat, 'gift-redeem', { action: 'verify_pin', code });
    const d = r.data;
    if (r.err) return rdSend(chat, X.netErr, rdBack(X));
    if (d && (d.error === 'too_many_attempts' || r.status === 429)) return rdSend(chat, X.tooMany, rdBack(X));
    if (d && d.error) return rdSend(chat, X.cfgErr, rdBack(X));
    if (!d || d.valid !== true) return rdSend(chat, (d && d.reason === 'used' ? X.pinUsed : X.pinBad) + '\n\n' + X.askPin, rdBack(X));
    const bonus = Number(d.bonus) > 0 ? fill(X.bonusPart, { b: d.bonus }) : '';
    chat.state = { step: 'rd', rd: { step: 'id', code, d: d.diamonds, b: Number(d.bonus) || 0, pid: String(d.partner_product_id) } }; await saveChat(chat);
    return rdSendGuide(chat, fill(X.pinOk, { d: d.diamonds, b: bonus }) + '\n\n' + X.askId + '\n\n' + (ID_HOW[Object.keys(T).find((k) => T[k] === t)] || ID_HOW.ht), rdBack(X));
  }
  async function rdSendGuide(chat, text, items) {
    try {
      const kb = wa(chat) ? wkb(items.map((b, i) => ({ text: b.text, callback_data: b.cb, n: i + 1 }))) : { inline_keyboard: items.map((b) => [{ text: b.text, callback_data: b.cb }]) };
      const cap = wa(chat) ? [text, '', ...items.map((b, i) => emoNum(i + 1, b.text))].join('\n') : text;
      const r = await sendPhotoSmart(chat.chat_id, SITE + '/uid-guide.jpg', cap, kb);
      if (r && r.ok !== false) return r;
    } catch (_) {}
    return rdSend(chat, text, items);
  }
  async function rdId(chat, t, text) {
    const X = rdX(chat); const rd = chat.state.rd;
    const id = String(text).replace(/\s/g, '');
    if (!/^\d{5,15}$/.test(id)) return rdSend(chat, X.idBad, rdBack(X));
    const r = await rdFn(chat, 'partner-verify', { partner_product_id: rd.pid, player_id: id });
    const d = r.data;
    if (r.err || !d || (d.error && d.valid !== false)) return rdSend(chat, X.netErr, rdBack(X));
    if (d.valid === false || !d.name) return rdSend(chat, X.playerBad, rdBack(X));
    rd.step = 'confirm'; rd.id = id; rd.name = String(d.name).slice(0, 80);
    chat.state = { step: 'rd', rd }; await saveChat(chat);
    const bonus = rd.b > 0 ? fill(X.bonusPart, { b: rd.b }) : '';
    const txt = [X.cfTitle, '', fill(X.lGift, { d: rd.d, b: bonus }), fill(X.lId, { id: esc(rd.id) }), fill(X.lName, { n: esc(rd.name) }), '', X.cfBody].join('\n');
    return rdSend(chat, txt, [{ text: X.ok, cb: 'rdok' }, { text: X.no, cb: 'rdno' }]);
  }
  async function rdConfirm(chat, t) {
    const X = rdX(chat); const st = chat.state || {};
    if (st.step !== 'rd' || !st.rd || st.rd.step !== 'confirm') return showMenu(chat, t);
    const rd = st.rd;
    chat.state = {}; await saveChat(chat); // pa kite yo klike de fwa
    await send(chat.chat_id, X.wait);
    const r = await rdFn(chat, 'gift-redeem', { action: 'claim', code: rd.code, player_id: rd.id, player_name: rd.name });
    const d = r.data;
    if (r.err || !d) { chat.state = { step: 'rd', rd }; await saveChat(chat); return rdSend(chat, X.netErr, [{ text: X.retry, cb: 'rdok' }, ...rdBack(X)]); }
    if (d.error === 'too_many_attempts' || r.status === 429) return rdSend(chat, X.tooMany, rdBack(X));
    if (d.valid === false) return rdSend(chat, X.pinUsed, rdBack(X));
    if (!d.success) return rdSend(chat, X.claimErr, [{ text: X.menu, cb: 'rd' }, ...rdBack(X)]);
    const done = /complet|termin|done|success/i.test(String(d.status || ''));
    const L = [done ? X.doneTitle : X.pendTitle, '', done ? X.doneBody : X.pendBody, '', fill(X.lGift, { d: rd.d, b: rd.b > 0 ? fill(X.bonusPart, { b: rd.b }) : '' }), fill(X.lId, { id: esc(rd.id) }), fill(X.lName, { n: esc(rd.name) })];
    const on = d.order_no || d.orderNo; if (on) L.push(fill(X.orderNo, { n: esc(on) }));
    L.push('', X.thanks);
    return rdSend(chat, L.join('\n'), rdBack(X));
  }
  async function onRdText(chat, t, msg) {
    const text = String(msg.text || '').trim(); const rd = chat.state.rd; const X = rdX(chat);
    if (rd.step === 'pin') {
      const m = text.replace(/\s/g, '').toUpperCase().match(PIN_RE);
      if (!m) return rdSend(chat, X.pinBad, rdBack(X));
      return rdPin(chat, t, m[0], msg);
    }
    if (rd.step === 'id') return rdId(chat, t, text);
    return rdSend(chat, X.cfBody, [{ text: X.ok, cb: 'rdok' }, { text: X.no, cb: 'rdno' }]);
  }

  async function human(chat, t, text) {
    if (wa(chat)) {
      try { await ntfy('🙋 WhatsApp: kliyan bezwen yon moun', '👤 ' + (chat.name || 'Pa idantifye') + (chat.user_id ? '\n🆔 ' + chat.user_id : '') + '\n📱 ' + (Number(chat.chat_id) - WA_MIN) + (text ? '\n💬 ' + String(text).slice(0, 300) : ''), 'urgent', 'sos'); } catch (_) {}
      const X = w(chat);
      return send(chat.chat_id, [X.supTitle, WL, X.supBody, '', emoNum(1, X.mainMenu)].join('\n'), wkb([{ text: X.mainMenu, callback_data: 'm', n: 1 }]));
    }
    try { await ntfy('🙋 Telegram: kliyan bezwen yon moun', '👤 ' + (chat.name || 'Pa idantifye') + (chat.user_id ? '\n🆔 ' + chat.user_id : '') + '\n💬 ' + String(text || '').slice(0, 300) + '\n📱 chat_id: ' + chat.chat_id, 'high', 'raising_hand'); } catch (_) {}
    return send(chat.chat_id, t.humanOk + '\n\n' + t.waTxt, { inline_keyboard: [[{ text: t.waBtn, url: WA_LINK }], [{ text: t.menu, callback_data: 'm' }]] });
  }

  /* ----- notifikasyon estati (webhook DB) ----- */
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function notifyOrder(rec) {
    if (rec.kind === 'recharge') return notifyRecharge(rec);
    if (rec.kind === 'broadcast') return pushBroadcast(rec);
    if (rec.kind === 'product') return pushProduct(rec);
    if (rec.kind === 'wallet') return pushWallet(rec);
    if (rec.kind === 'reward') return pushReward(rec);
    try {
      const { data: chats } = await db.from('tg_chats').select('chat_id,lang').eq('user_id', rec.user_id);
      for (const c of chats || []) {
        const t = T[c.lang] || T.ht;
        if (isWaCid(c.chat_id) && rec.status === 'terminee') { const X = W[c.lang] || W.ht; await send(c.chat_id, [X.doneNotif, '', '💎 ' + esc(rec.product) + ' ' + esc(rec.variant || ''), '🆔 ' + esc(rec.order_no), '', emoNum(1, X.oOrders), emoNum(2, X.mainMenu)].join('\n'), wkb([{ text: X.oOrders, callback_data: 'ord', n: 1 }, { text: X.mainMenu, callback_data: 'm', n: 2 }])); continue; }
        const text = rec.status === 'terminee' ? fill(t.notify_done, { n: esc(rec.order_no), p: esc(rec.product), v: esc(rec.variant || '') }) : fill(t.notify_cancel, { n: esc(rec.order_no), s: stLabel(t, rec.status) });
        await send(c.chat_id, text, { inline_keyboard: [[{ text: t.orders, callback_data: 'ord' }, { text: t.menu, callback_data: 'm' }]] });
      }
    } catch (_) {}
  }

  async function notifyRecharge(rec) {
    try {
      const { data: chats } = await db.from('tg_chats').select('chat_id,lang').eq('user_id', rec.user_id);
      let bal = 0; try { bal = await getBalance(rec.user_id); } catch (_) {}
      for (const c of chats || []) {
        const t = T[c.lang] || T.ht;
        const ok = rec.status === 'approved';
        if (ok && isWaCid(c.chat_id)) { const X = W[c.lang] || W.ht; await send(c.chat_id, [X.rcTitle, WL, '💰 *+' + money(rec.amount) + '*', fill(X.rcBal, { b: money(bal) }), '', emoNum(1, X.buyNow), emoNum(2, X.menu), '', X.rcFoot].join('\n'), wkb([{ text: X.buyNow, callback_data: 'l:0', n: 1 }, { text: X.menu, callback_data: 'm', n: 2 }])); continue; }
        await send(c.chat_id, ok ? fill(t.rcApproved, { a: money(rec.amount), b: money(bal) }) : fill(t.rcRejected, { r: esc(rec.ref) }), { inline_keyboard: [[{ text: t.buyNow, callback_data: 'l:0' }], [{ text: t.menu, callback_data: 'm' }]] });
      }
    } catch (_) {}
  }

  async function sendToAll(build) {
    const { data: chats } = await db.from('tg_chats').select('chat_id,lang,updated_at').limit(5000);
    const cutoff = Date.now() - 60 * 86400000;
    // WhatsApp: seulement moun ki te ekri bot la nan 60 dènye jou yo (pou pa gen plent)
    const list = (chats || []).filter((c) => !isWaCid(c.chat_id) || !c.updated_at || new Date(c.updated_at).getTime() > cutoff);
    waMass = true;
    try {
      for (let i = 0; i < list.length; i += 20) {
        await Promise.all(list.slice(i, i + 20).map((c) => build(c, T[c.lang] || T.ht).catch(() => {})));
        if (i + 20 < list.length) await sleep(1100);
      }
    } finally { waMass = false; }
  }
  async function pushBroadcast(rec) {
    try {
      const { data: b } = await db.from('site_banners').select('image_url,link_url,expires_at').eq('id', rec.id).maybeSingle();
      if (!b || (b.expires_at && new Date(b.expires_at) < new Date())) return;
      let led = null;
      if (String(b.image_url || '').startsWith('led:')) { try { led = JSON.parse(b.image_url.slice(4)).t; } catch (_) {} if (!led) return; }
      await sendToAll(async (c, t) => {
        const rows = [];
        if (b.link_url && /^https?:\/\//i.test(b.link_url)) rows.push([{ text: t.openBtn, url: b.link_url }]);
        rows.push([{ text: t.products, callback_data: 'l:0' }]);
        const kb = { inline_keyboard: rows };
        if (led) return send(c.chat_id, '📢 <b>' + esc(led) + '</b>', kb);
        const r = await sendPhotoSmart(c.chat_id, b.image_url, '📢', kb);
        if (!r || !r.ok) return;
      });
    } catch (_) {}
  }
  async function pushProduct(rec) {
    try {
      const { data: p } = await db.from('products').select('id,name,icon,image,active').eq('id', rec.id).maybeSingle();
      if (!p || p.active === false) return;
      await sendToAll(async (c, t) => {
        const cap = t.newProduct + '\n' + ((p.icon && String(p.icon).length <= 4) ? p.icon + ' ' : '') + '<b>' + esc(p.name) + '</b>';
        const kb = { inline_keyboard: [[{ text: t.viewBtn, callback_data: 'p:' + p.id }]] };
        let r = p.image ? await sendPhotoSmart(c.chat_id, p.image, cap, kb) : { ok: false };
        if (!r || !r.ok) await send(c.chat_id, cap, kb);
      });
    } catch (_) {}
  }
  async function pushWallet(rec) {
    try {
      const { data: w } = await db.from('wallet_transactions').select('user_id,amount,label,type').eq('id', rec.id).maybeSingle();
      if (!w || w.type !== 'in' || !(Number(w.amount) > 0) || /^Rechaj/i.test(w.label || '')) return;
      const isBonus = /bonus|🎁|promo|rediksyon/i.test(w.label || '');
      const { data: chats } = await db.from('tg_chats').select('chat_id,lang').eq('user_id', w.user_id);
      if (!chats || !chats.length) return;
      const bal = await getBalance(w.user_id);
      for (const c of chats) {
        const t = T[c.lang] || T.ht;
        if (isWaCid(c.chat_id)) { const X = W[c.lang] || W.ht; await send(c.chat_id, [isBonus ? X.bonusTitle : X.moneyTitle, WL, (isBonus ? '🎁 ' : '💰 ') + '*+' + money(w.amount) + '*', ...(w.label ? ['📝 ' + esc(w.label)] : []), fill(X.rcBal, { b: money(bal) }), '', emoNum(1, X.buyNow), emoNum(2, X.menu), '', X.rcFoot].join('\n'), wkb([{ text: X.buyNow, callback_data: 'l:0', n: 1 }, { text: X.menu, callback_data: 'm', n: 2 }])); continue; }
        const text = (isBonus ? t.bonusTitle : t.moneyTitle) + '\n━━━━━━━━━━━━\n' + (isBonus ? '🎁 ' : '💰 ') + '<b>+' + money(w.amount) + '</b>\n' + (w.label ? '📝 ' + esc(w.label) + '\n' : '') + fill(t.balL, { b: money(bal) });
        await send(c.chat_id, text, { inline_keyboard: [[{ text: t.buyNow, callback_data: 'l:0' }], [{ text: t.menu, callback_data: 'm' }]] });
      }
    } catch (_) {}
  }
  async function pushReward(rec) {
    try {
      const { data: r } = await db.from('reward_claims').select('user_id,variant_id,pin_code').eq('id', rec.id).maybeSingle();
      if (!r) return;
      const { data: v } = await db.from('variants').select('label').eq('id', r.variant_id).maybeSingle();
      const { data: chats } = await db.from('tg_chats').select('chat_id,lang').eq('user_id', r.user_id);
      for (const c of chats || []) {
        const t = T[c.lang] || T.ht;
        if (isWaCid(c.chat_id)) { const X = W[c.lang] || W.ht; await send(c.chat_id, [X.rwTitle, WL, '🎁 *' + esc((v && v.label) || '') + '*', fill(X.rwCode, { c: esc(r.pin_code || '') }), '', emoNum(1, X.rwMine), emoNum(2, X.mainMenu), '', X.thanksLoyal].join('\n'), wkb([{ text: X.rwMine, callback_data: 'rwm', n: 1 }, { text: X.mainMenu, callback_data: 'm', n: 2 }])); continue; }
        await send(c.chat_id, t.rewardReady + '\n🎁 <b>' + esc((v && v.label) || '') + '</b>\n' + t.rwCode + ' : <code>' + esc(r.pin_code || '') + '</code>', { inline_keyboard: [[{ text: t.rwMine, callback_data: 'rwm' }]] });
      }
    } catch (_) {}
  }

  /* ----- antre prensipal ----- */
  async function handle(update) {
    try {
      if (update.order_event) return notifyOrder(update.order_event);
      if (update.message && update.message.chat) {
        const m = update.message;
        const chat = await getChat(m.chat.id, m.from?.language_code);
        const t = T[chat.lang];
        const text = String(m.text || '');
        const st = chat.state || {};
        if (!text) { if (m.photo && st.step === 'rc' && st.rc) return onRcPhoto(chat, t, m); return; }
        if (/^\/start|^\/menu/i.test(text)) { chat.state = {}; await saveChat(chat); return showMenu(chat, t); }
        if (/^\/ai\b/i.test(text)) { try { await groq([{ role: 'user',
    content: 'Reply with JSON {"ok":true}' }]); return send(chat.chat_id, '✅ IA mache (Groq OK).'); } catch (e) { return send(chat.chat_id, '❌ IA pa mache: ' + esc(String(e && e.message || e).slice(0, 200))); } }
        // Kliyan an chanje lide pandan bot la ap tann yon repons: kòmand klè yo pase anvan (pa kole sou ansyen kesyon an)
        if (st.step && st.step !== 'go') {
          const n0 = text.trim();
          const lc = n0.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
          const isCancel = lc.length <= 20 && /^(anile|annule|annuler|cancel|cancelar|kanpe|stop|sispann|quitter|retounen|retour|back|atras)\b/.test(lc);
          const looksData = /^[\d\s+.,-]+$/.test(n0) || PIN_RE.test(n0.replace(/\s/g, '')) || /@/.test(n0);
          if (!looksData && n0.length <= 40) {
            const ri0 = ruleIntent(n0);
            const wantsRd = /\b(redeem|redim|reclame|reclamer|canjear|canje)\b/i.test(n0);
            const strong = st.step === 'buy' ? (ri0 === 'menu' || ri0 === 'help') : (ri0 && ri0 !== 'want');
            if (isCancel || wantsRd || strong) {
              chat.state = {}; await saveChat(chat);
              if (isCancel) return showMenu(chat, t);
              return onFreeText(chat, t, m);
            }
          }
        }
        if (st.step === 'rc' && st.rc && st.rc.step !== 'go') return onRcText(chat, t, m);
        if (st.step === 'rd' && st.rd) return onRdText(chat, t, m);
        if (st.step === 'pin') return onPin(chat, t, m);
        if (st.step === 'ask_id') { if (/^\d{8}$/.test(text.trim())) return identify(chat, t, text.trim()); return send(chat.chat_id, t.idBad); }
        if (st.step === 'buy' && st.buy && st.buy.step !== 'confirm') return onBuyText(chat, t, m);
        return onFreeText(chat, t, m);
      }
      const cq = update.callback_query;
      if (cq && cq.message) {
        const chat = await getChat(cq.message.chat.id, cq.from?.language_code);
        let t = T[chat.lang];
        const edit = { message_id: cq.message.message_id };
        const data = String(cq.data || 'm');
        const i = data.indexOf(':');
        const kind = i < 0 ? data : data.slice(0, i);
        const arg = i < 0 ? null : data.slice(i + 1);
        await api('answerCallbackQuery', { callback_query_id: cq.id });
        if (kind === 's') { if (T[arg]) { chat.lang = arg; t = T[arg]; await saveChat(chat); } return showMenu(chat, t, edit); }
        if (kind === 'm') { chat.state = {}; await saveChat(chat); return showMenu(chat, t, edit); }
        if (kind === 'g') return out(chat, edit, t.pickLang, { inline_keyboard: [LANGS.map(([c, n]) => ({ text: n, callback_data: 's:' + c })), [{ text: t.menu, callback_data: 'm' }]] });
        if (kind === 'h') return showHelp(chat, t, edit);
        if (kind === 'l') return listProducts(chat, t, arg, edit);
        if (kind === 'p') return showProduct(chat, t, arg, edit);
        if (kind === 'conn') return askIdentify(chat, t, null);
        if (kind === 'set') {
          if (!chat.user_id) return showMenu(chat, t, edit);
          return out(chat, edit, t.setTitle, { inline_keyboard: [[{ text: t.myAcct, callback_data: 'acc' }, { text: t.lang, callback_data: 'g' }], [{ text: t.outBtn, callback_data: 'out' }, { text: t.menu, callback_data: 'm' }]] });
        }
        if (kind === 'acc') {
          if (!chat.user_id) return showMenu(chat, t, edit);
          const { data: pr } = await db.from('profiles').select('name,public_id').eq('id', chat.user_id).maybeSingle();
          return out(chat, edit, fill(t.acctInfo, { n: esc((pr && pr.name) || chat.name || ''), id: esc((pr && pr.public_id) || '') }), { inline_keyboard: [[{ text: t.back, callback_data: 'set' }, { text: t.menu, callback_data: 'm' }]] });
        }
        if (kind === 'out') { chat.user_id = null; chat.name = null; chat.state = {}; chat.pin_fail = 0; chat.locked_until = null; await saveChat(chat); return send(chat.chat_id, t.outDone); }
        if (kind === 'rd') return redeemStart(chat, t, edit);
        if (kind === 'rdok') return rdConfirm(chat, t);
        if (kind === 'rdno') { chat.state = {}; await saveChat(chat); return showMenu(chat, t, edit); }
        if (kind === 'rw') return showRewards(chat, t, edit);
        if (kind === 'rwm') return showMyRewards(chat, t, edit);
        if (kind === 'rwr') return requestRewardBot(chat, t, arg, edit);
        if (kind === 'tut') return showTutorials(chat, t, edit);
        if (kind === 'tu') return sendTutorial(chat, t, arg);
        if (kind === 'rcgo') return rcAskAmount(chat, t);
        if (kind === 'rcsok') return rcSmsConfirm(chat, t);
        if (kind === 'rcm') return rcStart(chat, t, arg);
        if (kind === 'v') return startVariant(chat, t, arg);
        if (kind === 'cx') return startCalc(chat, t, arg);
        if (kind === 'rec') return rcStart(chat, t);
        if (kind === 'hum') return human(chat, t, '');
        if (kind === 'bal') return chat.user_id ? showBalance(chat, t) : askIdentify(chat, t, { kind: 'bal' });
        if (kind === 'ord') return chat.user_id ? showOrders(chat, t) : askIdentify(chat, t, { kind: 'ord' });
        if (kind === 'chg') {
          const sb = chat.state && chat.state.buy;
          if (!sb) return showMenu(chat, t, edit);
          return sb.mode === 'calc' ? startCalc(chat, t, sb.product_id) : startVariant(chat, t, sb.variant_id);
        }
        if (kind === 'rt') {
          const sb = chat.state && chat.state.buy;
          if (sb && sb.step === 'confirm') return sendConfirm(chat, t, sb);
          return showMenu(chat, t, edit);
        }
        if (kind === 'no') {
          chat.state = {}; await saveChat(chat);
          if (wa(chat)) { const X = w(chat); return send(chat.chat_id, [X.cancTitle, '', X.cancBody, '', emoNum(1, X.mainMenu)].join('\n'), wkb([{ text: X.mainMenu, callback_data: 'm', n: 1 }])); }
          return out(chat, edit, t.cancelled, kbMenuOnly(t));
        }
        if (kind === 'ok') {
          const st = chat.state || {};
          if (st.step === 'buy' && st.buy && st.buy.step === 'confirm') return askPin(chat, t, { kind: 'buy', buy: st.buy });
          return showMenu(chat, t, edit);
        }
        return showMenu(chat, t, edit);
      }
    } catch (e) {
      try {
        const chatId = (update.message && update.message.chat.id) || (update.callback_query && update.callback_query.message.chat.id);
        if (chatId) await send(chatId, T.ht.err);
      } catch (_) {}
    }
  }
  return handle;
}

/* ------------------------- Ti app (paj /bot.html) ------------------------- */
// Menm sèvo bot la, men repons yo retounen bay paj la olye de Telegram.
const WEB_MIN = 7000000000000000, WEB_MAX = 7900000000000000;
export async function webReply(deps, body) {
  const { db, mintUser, groq, ntfy, ocr } = deps;
  const cid = Number(body.cid);
  if (!Number.isSafeInteger(cid) || cid < WEB_MIN || cid > WEB_MAX) return { msgs: [] };
  const msgs = [];
  let seq = 0;
  const base = Date.now() * 100;
  let photoBytes = null;
  if (body.photo) { try { const bin = atob(String(body.photo)); photoBytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) photoBytes[i] = bin.charCodeAt(i); } catch (_) {} }
  const webFetch = async (u, o) => {
    if (String(u).includes('/file/bot')) return { arrayBuffer: async () => (photoBytes || new Uint8Array(0)).buffer };
    const method = String(u).split('/').pop();
    if (method === 'getFile') return { json: async () => ({ ok: !!photoBytes, result: { file_path: 'web.jpg' } }) };
    let b = {};
    try {
      if (o && o.body && typeof o.body !== 'string' && typeof o.body.get === 'function') { b = { caption: o.body.get('caption') || '', reply_markup: JSON.parse(o.body.get('reply_markup') || 'null') }; }
      else b = JSON.parse((o && o.body) || '{}');
    } catch (_) {}
    if (body.wa === true && b.reply_markup && b.reply_markup.inline_keyboard) {
      const rows = b.reply_markup.inline_keyboard.map((r) => r.filter((x) => !(x.url && String(x.url).startsWith('https://wa.me/')))).filter((r) => r.length);
      b.reply_markup = { ...b.reply_markup, inline_keyboard: rows };
    }
    const id = base + (++seq);
    if (method === 'sendPhoto') {
      const pm = { m: 'send', id, text: b.caption || '', kb: b.reply_markup || null };
      if (body.wa === true) {
        if (typeof b.photo === 'string') pm.photo = b.photo;
        else if (o && o.body && typeof o.body.get === 'function') {
          try { const ab = new Uint8Array(await o.body.get('photo').arrayBuffer()); let bin = ''; for (let i = 0; i < ab.length; i += 8192) bin += String.fromCharCode(...ab.subarray(i, i + 8192)); pm.photo_b64 = btoa(bin); } catch (_) {}
        }
      }
      msgs.push(pm); return { json: async () => ({ ok: true, result: { message_id: id } }) };
    }
    if (method === 'sendMessage') msgs.push({ m: 'send', id, text: b.text || '', kb: b.reply_markup || null });
    else if (method === 'editMessageText') msgs.push({ m: 'edit', id: b.message_id, text: b.text || '', kb: b.reply_markup || null });
    else if (method === 'sendVideo') msgs.push({ m: 'video', id, video: b.video, text: b.caption || '', kb: b.reply_markup || null });
    else if (method === 'deleteMessage') msgs.push({ m: 'del', id: b.message_id });
    return { json: async () => ({ ok: true, result: { message_id: id } }) };
  };
  const handle = makeBot({ token: 'WEB', db, fetchFn: webFetch, mintUser, groq, ntfy, ocr });
  const from = { language_code: String(body.lang || '').slice(0, 2) };
  const mid = Number(body.mid) || base;
  let update;
  if (typeof body.cb === 'string') update = { callback_query: { id: 'w', data: body.cb.slice(0, 64), message: { chat: { id: cid }, message_id: Number(body.mid) || 0 }, from } };
  else if (photoBytes) update = { message: { message_id: mid, chat: { id: cid }, from, photo: [{ file_id: 'web' }] } };
  else update = { message: { message_id: mid, chat: { id: cid }, from, text: String(body.text || '').slice(0, 1000) } };
  try { await handle(update); } catch (e) { console.error('web-error', String((e && e.message) || e)); msgs.push({ m: 'send', id: base + 99, text: '⚠️ Erè. Eseye ankò.', kb: null }); }
  return { msgs };
}

/* ------------------------------ Deno serve ------------------------------ */
if (typeof Deno !== 'undefined' && Deno.serve) {
  const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type, authorization, apikey, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
  Deno.serve(async (req) => {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const token = Deno.env.get('TELEGRAM_BOT_TOKEN');
    if (!token) return new Response('TELEGRAM_BOT_TOKEN manke', { status: 500 });
    const secret = await sha256hex(token + ':kerrytopup-webhook');
    const url = new URL(req.url);
    const SB = Deno.env.get('SUPABASE_URL');
    const db = createClient(SB, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'));

    if (req.method === 'GET') {
      if (url.searchParams.get('setup') === '1') {
        const r = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: `${SB}/functions/v1/telegram-bot`, secret_token: secret, allowed_updates: ['message', 'callback_query'], drop_pending_updates: true }) });
        const j = await r.json();
        return new Response(j.ok ? '✅ Bot la konekte! Ale nan Telegram epi ekri /start.' : '❌ ' + JSON.stringify(j), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
      return new Response('Kerry Topup bot OK');
    }

    const body = await req.json().catch(() => null);
    if (!body) return new Response('ok');

    const ntfy = async (title, message, priority, tag) => {
      try {
        const { data } = await db.from('site_content').select('content').eq('key', 'payment_settings').maybeSingle();
        let cfg = data?.content; if (typeof cfg === 'string') { try { cfg = JSON.parse(cfg); } catch (_) { cfg = {}; } }
        const topic = String((cfg && cfg.ntfyTopic) || '').trim();
        if (!topic) { console.error('ntfy: pa gen ntfyTopic'); return; }
        const pri = { urgent: 5, high: 4, default: 3, low: 2, min: 1 }[priority || 'high'] || 4;
        let lastErr = '';
        for (let i = 0; i < 3; i++) {
          try {
            const r = await fetch('https://ntfy.sh/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topic, title: title || 'Kerry Topup', message, priority: pri, tags: [tag || 'bell'] }) });
            if (r.ok) return;
            lastErr = r.status + ' ' + (await r.text().catch(() => '')).slice(0, 200);
          } catch (e) { lastErr = String(e && e.message || e); }
          await new Promise((res) => setTimeout(res, 700));
        }
        console.error('ntfy echwe:', lastErr);
      } catch (e) { console.error('ntfy erè:', e && e.message || e); }
    };
    const groq = async (messages) => {
      const key = Deno.env.get('GROQ_API_KEY');
      if (!key) throw new Error('no key');
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'llama-3.3-70b-versatile', messages, temperature: 0.2, response_format: { type: 'json_object' }, max_tokens: 400 }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error('HTTP ' + r.status + ': ' + ((j.error && j.error.message) || ''));
      return j.choices[0].message.content;
    };
    // Sesyon itilizatè (menm règ ak sit la): lyen magique -> sesyon
    const sessCache = (globalThis.__ktSess = globalThis.__ktSess || new Map());
    const mintUser = async (userId) => {
      const hit = sessCache.get(userId);
      if (hit && hit.exp > Date.now()) return hit.client;
      const client = await mintFresh(userId);
      sessCache.set(userId, { client, exp: Date.now() + 45 * 60 * 1000 });
      return client;
    };
    const mintFresh = async (userId) => {
      const { data: u } = await db.auth.admin.getUserById(userId);
      const email = u?.user?.email;
      const { data: l, error } = await db.auth.admin.generateLink({ type: 'magiclink', email });
      if (error) throw error;
      const anon = createClient(SB, Deno.env.get('SUPABASE_ANON_KEY'), { auth: { persistSession: false, autoRefreshToken: false } });
      const { data: s, error: e2 } = await anon.auth.verifyOtp({ token_hash: l.properties.hashed_token, type: 'magiclink' });
      if (e2) throw e2;
      return createClient(SB, Deno.env.get('SUPABASE_ANON_KEY'), { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { Authorization: 'Bearer ' + s.session.access_token } } });
    };
    let waCfgC;
    const getWaCfg = async () => {
      if (waCfgC === undefined) {
        try {
          const [u, s2] = await Promise.all([db.from('tg_config').select('value').eq('key', 'wa_bridge_url').maybeSingle(), db.from('tg_config').select('value').eq('key', 'notify_secret').maybeSingle()]);
          waCfgC = (u.data && u.data.value && s2.data && s2.data.value) ? { url: String(u.data.value).replace(/\/+$/, ''), secret: s2.data.value } : null;
        } catch (_) { waCfgC = null; }
      }
      return waCfgC;
    };
    // OCR resi yo fèt sou sèvè WhatsApp la (menm sekrè ak /push)
    const ocr = async (bytes) => {
      const cfg = await getWaCfg(); if (!cfg) throw new Error('no bridge');
      let bin = ''; for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
      const r = await fetch(cfg.url + '/ocr', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-KT-Notify': cfg.secret }, body: JSON.stringify({ image: btoa(bin) }), signal: AbortSignal.timeout(50000) });
      if (!r.ok) throw new Error('ocr HTTP ' + r.status);
      return await r.json();
    };
    if (body.web === true) {
      const r = await webReply({ db, mintUser, groq, ntfy, ocr }, body);
      return new Response(JSON.stringify(r), { headers: { ...CORS, 'Content-Type': 'application/json' } });
    }
    const waPush = async (p) => {
      const waCfg = await getWaCfg();
      if (!waCfg) return;
      await fetch(waCfg.url + '/push', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-KT-Notify': waCfg.secret }, body: JSON.stringify(p) });
    };
    const handle = makeBot({ token, db, fetchFn: fetch, mintUser, groq, ntfy, waPush, ocr });

    // Notifikasyon estati kòmand (soti nan trigger DB a)
    if (req.headers.get('X-KT-Notify')) {
      const { data: cfg } = await db.from('tg_config').select('value').eq('key', 'notify_secret').maybeSingle();
      if (!cfg || cfg.value !== req.headers.get('X-KT-Notify')) return new Response('forbidden', { status: 403 });
      await handle({ order_event: body });
      return new Response('ok');
    }
    if (req.headers.get('X-Telegram-Bot-Api-Secret-Token') !== secret) return new Response('forbidden', { status: 403 });
    await handle(body);
    return new Response('ok');
  });
}
