(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);

  const el = {
    sidebar: $("#sidebar"),
    chatMessages: $("#chat-messages"),
    welcome: $("#welcome-panel"),
    conversationList: $("#conversation-list"),
    userInput: $("#user-input"),
    sendButton: $("#send-button"),
    typing: $("#typing-indicator"),
    fileInput: $("#file-input"),
    attachButton: $("#attach-button"),
    attachmentList: $("#attachment-list"),
    notice: $("#status-notice"),
    settingsModal: $("#settings-modal"),
    userName: $("#user-name"),
    language: $("#language-select"),
    textShare: $("#text-share"),
    splitLabel: $("#split-label"),
    textShareValue: $("#text-share-value"),
    imageShareValue: $("#image-share-value"),
    splitTextBar: $("#split-text-bar"),
    sidebarUserName: $("#sidebar-user-name"),
    profileAvatar: $("#profile-avatar"),
    toast: $("#toast"),
    modeChat: $("#mode-chat"),
    modeImage: $("#mode-image")
  };

  const DB_NAME = "AryAI_Database";
  const DB_VERSION = 2;

  const LOCAL_CHATS_KEY = "aryai_chats_fallback_v2";
  const LOCAL_PROFILE_KEY = "aryai_profile_fallback_v2";

  const MAX_FILES = 5;
  const MAX_FILE_SIZE = 2 * 1024 * 1024;
  const MAX_TOTAL_FILE_SIZE = 5 * 1024 * 1024;
  const MAX_TEXT_FILE_CHARS = 50000;
  const MAX_HISTORY_MESSAGES = 40;

  const LANGUAGES = {
    en: {
      workspace:"AI WORKSPACE",newChat:"New chat",history:"Recent conversations",personalSpace:"Personal space",assistantTitle:"Your AI assistant",assistantSubtitle:"Ask, create, and explore with AryAI",cloudConnected:"Cloud connected",chatMode:"◉ Chat",imageMode:"✦ Create image",welcomeTitle:"What can we create today?",welcomeText:"Ask a question, work on code, or switch to image mode to create something new.",thinking:"AryAI is thinking…",chatPlaceholder:"Message AryAI…",imagePlaceholder:"Describe the image you want to create…",enterHint:"Enter to send · Shift + Enter for a new line",privacyHint:"Your chats are saved on this device",settings:"Settings",displayName:"Display name",namePlaceholder:"Your name",interfaceLanguage:"Interface language",budgetSplit:"Daily budget split preference",textShare:"Text",imageShare:"Images",budgetNote:"This saves your preferred split. Cloudflare bills actual model usage separately; this setting does not enforce a provider-side spending limit.",cancel:"Cancel",saveSettings:"Save settings",you:"You",guest:"Guest",attached:"Attached",remove:"Remove",fileTooLarge:"File is too large (2 MB maximum per file).",tooManyFiles:"You can attach up to 5 files.",totalTooLarge:"Combined file size must be 5 MB or less.",textAttachment:"Text file ready",imageAttachment:"Image ready for visual analysis",binaryAttachment:"File selected. AryAI can see its name and type, but cannot read this format yet.",sendError:"AryAI could not complete the request.",stopped:"Generation stopped.",imageFailed:"Image generation failed.",emptyTitle:"New conversation",storageWarning:"Local history storage is unavailable; this chat may not persist after closing the page.",profileSaved:"Settings saved.",noChats:"Your conversations will appear here.",deleteChat:"Delete",chatWelcome:"Hello! I’m AryAI. What would you like to work on?",imageCreated:"Image created",unsupportedImage:"This image type is not supported. Use PNG, JPEG, or WebP.",healthError:"Could not connect to AryAI. Check the Worker deployment and try again."
    },

    fa: {
      workspace:"فضای کار هوش مصنوعی",newChat:"گفت‌وگوی جدید",history:"گفت‌وگوهای اخیر",personalSpace:"فضای شخصی",assistantTitle:"دستیار هوش مصنوعی شما",assistantSubtitle:"با AryAI سؤال بپرسید، بسازید و کشف کنید",cloudConnected:"متصل به فضای ابری",chatMode:"◉ گفتگو",imageMode:"✦ ساخت تصویر",welcomeTitle:"امروز چی بسازیم؟",welcomeText:"سؤال بپرسید، روی کد کار کنید یا برای ساخت تصویر به حالت تصویر بروید.",thinking:"AryAI در حال فکر کردن است…",chatPlaceholder:"پیامی برای AryAI بنویسید…",imagePlaceholder:"تصویری را که می‌خواهید بسازید توصیف کنید…",enterHint:"Enter برای ارسال · Shift + Enter برای خط جدید",privacyHint:"گفتگوها روی همین دستگاه ذخیره می‌شوند",settings:"تنظیمات",displayName:"نام نمایشی",namePlaceholder:"نام شما",interfaceLanguage:"زبان رابط کاربری",budgetSplit:"تقسیم پیشنهادی بودجه روزانه",textShare:"متن",imageShare:"تصویر",budgetNote:"این گزینه فقط تقسیم دلخواه شما را ذخیره می‌کند. هزینه واقعی مدل‌ها جداگانه توسط Cloudflare محاسبه می‌شود و این تنظیم محدودیت هزینه سمت سرویس‌دهنده نیست.",cancel:"لغو",saveSettings:"ذخیره تنظیمات",you:"شما",guest:"مهمان",attached:"پیوست‌شده",remove:"حذف",fileTooLarge:"حجم هر فایل نباید بیشتر از ۲ مگابایت باشد.",tooManyFiles:"حداکثر می‌توانید ۵ فایل پیوست کنید.",totalTooLarge:"مجموع حجم فایل‌ها باید حداکثر ۵ مگابایت باشد.",textAttachment:"فایل متنی آماده است",imageAttachment:"تصویر برای بررسی آماده است",binaryAttachment:"فایل انتخاب شد. AryAI نام و نوع آن را می‌بیند، اما فعلاً نمی‌تواند محتوای این قالب را بخواند.",sendError:"AryAI نتوانست درخواست را کامل کند.",stopped:"تولید متوقف شد.",imageFailed:"ساخت تصویر ناموفق بود.",emptyTitle:"گفتگوی جدید",storageWarning:"ذخیره‌سازی محلی در دسترس نیست؛ ممکن است گفتگو پس از بستن صفحه باقی نماند.",profileSaved:"تنظیمات ذخیره شد.",noChats:"گفتگوهای شما اینجا نمایش داده می‌شوند.",deleteChat:"حذف",chatWelcome:"سلام! من AryAI هستم. روی چه چیزی کار کنیم؟",imageCreated:"تصویر ساخته شد",unsupportedImage:"این قالب تصویر پشتیبانی نمی‌شود. از PNG، JPEG یا WebP استفاده کنید.",healthError:"اتصال به AryAI برقرار نشد. انتشار Worker را بررسی و دوباره امتحان کنید."
    },

    ar: {
      workspace:"مساحة عمل الذكاء الاصطناعي",newChat:"محادثة جديدة",history:"المحادثات الأخيرة",personalSpace:"مساحة شخصية",assistantTitle:"مساعدك الذكي",assistantSubtitle:"اسأل وأنشئ واستكشف مع AryAI",cloudConnected:"متصل بالسحابة",chatMode:"◉ دردشة",imageMode:"✦ إنشاء صورة",welcomeTitle:"ماذا يمكننا أن ننشئ اليوم؟",welcomeText:"اطرح سؤالاً أو اعمل على كود أو انتقل إلى وضع الصور لإنشاء شيء جديد.",thinking:"AryAI يفكر…",chatPlaceholder:"اكتب رسالة إلى AryAI…",imagePlaceholder:"صف الصورة التي تريد إنشاءها…",enterHint:"Enter للإرسال · Shift + Enter لسطر جديد",privacyHint:"تُحفظ محادثاتك على هذا الجهاز",settings:"الإعدادات",displayName:"الاسم المعروض",namePlaceholder:"اسمك",interfaceLanguage:"لغة الواجهة",budgetSplit:"تفضيل تقسيم الميزانية اليومية",textShare:"نص",imageShare:"صور",budgetNote:"يحفظ هذا التقسيم المفضل فقط. تحسب Cloudflare الاستخدام الفعلي بشكل منفصل؛ ولا يفرض هذا الإعداد حداً للإنفاق لدى المزود.",cancel:"إلغاء",saveSettings:"حفظ الإعدادات",you:"أنت",guest:"ضيف",attached:"مرفق",remove:"إزالة",fileTooLarge:"الحد الأقصى لحجم الملف ٢ ميغابايت.",tooManyFiles:"يمكنك إرفاق ٥ ملفات كحد أقصى.",totalTooLarge:"يجب ألا يتجاوز الحجم الإجمالي ٥ ميغابايت.",textAttachment:"الملف النصي جاهز",imageAttachment:"الصورة جاهزة للتحليل",binaryAttachment:"تم اختيار الملف. يمكن لـ AryAI رؤية اسمه ونوعه، لكنه لا يستطيع قراءة هذا التنسيق بعد.",sendError:"تعذر على AryAI إكمال الطلب.",stopped:"تم إيقاف التوليد.",imageFailed:"فشل إنشاء الصورة.",emptyTitle:"محادثة جديدة",storageWarning:"التخزين المحلي غير متاح؛ قد لا تبقى المحادثة بعد إغلاق الصفحة.",profileSaved:"تم حفظ الإعدادات.",noChats:"ستظهر محادثاتك هنا.",deleteChat:"حذف",chatWelcome:"مرحباً! أنا AryAI. ما الذي تريد العمل عليه؟",imageCreated:"تم إنشاء الصورة",unsupportedImage:"نوع الصورة غير مدعوم. استخدم PNG أو JPEG أو WebP.",healthError:"تعذر الاتصال بـ AryAI. تحقق من نشر Worker وحاول مرة أخرى."
    },

    tr: {
      workspace:"YAPAY ZEKA ÇALIŞMA ALANI",newChat:"Yeni sohbet",history:"Son sohbetler",personalSpace:"Kişisel alan",assistantTitle:"Yapay zeka asistanınız",assistantSubtitle:"AryAI ile sorun, oluşturun ve keşfedin",cloudConnected:"Buluta bağlı",chatMode:"◉ Sohbet",imageMode:"✦ Görsel oluştur",welcomeTitle:"Bugün ne oluşturalım?",welcomeText:"Bir soru sorun, kod üzerinde çalışın veya yeni bir şey oluşturmak için görsel moduna geçin.",thinking:"AryAI düşünüyor…",chatPlaceholder:"AryAI'ye mesaj yazın…",imagePlaceholder:"Oluşturmak istediğiniz görseli açıklayın…",enterHint:"Göndermek için Enter · Yeni satır için Shift + Enter",privacyHint:"Sohbetleriniz bu cihazda saklanır",settings:"Ayarlar",displayName:"Görünen ad",namePlaceholder:"Adınız",interfaceLanguage:"Arayüz dili",budgetSplit:"Günlük bütçe paylaşım tercihi",textShare:"Metin",imageShare:"Görsel",budgetNote:"Bu yalnızca tercih ettiğiniz oranı kaydeder. Gerçek model kullanımı Cloudflare tarafından ayrıca ücretlendirilir; bu ayar sağlayıcı tarafında harcama sınırı koymaz.",cancel:"İptal",saveSettings:"Ayarları kaydet",you:"Siz",guest:"Misafir",attached:"Eklendi",remove:"Kaldır",fileTooLarge:"Dosya başına en fazla 2 MB.",tooManyFiles:"En fazla 5 dosya ekleyebilirsiniz.",totalTooLarge:"Toplam dosya boyutu 5 MB veya daha az olmalıdır.",textAttachment:"Metin dosyası hazır",imageAttachment:"Görsel analiz için hazır",binaryAttachment:"Dosya seçildi. AryAI adını ve türünü görebilir, ancak bu biçimi henüz okuyamaz.",sendError:"AryAI isteği tamamlayamadı.",stopped:"Üretim durduruldu.",imageFailed:"Görsel oluşturulamadı.",emptyTitle:"Yeni sohbet",storageWarning:"Yerel geçmiş depolaması kullanılamıyor; sohbet sayfa kapatıldıktan sonra kalmayabilir.",profileSaved:"Ayarlar kaydedildi.",noChats:"Sohbetleriniz burada görünecek.",deleteChat:"Sil",chatWelcome:"Merhaba! Ben AryAI. Ne üzerinde çalışmak istersiniz?",imageCreated:"Görsel oluşturuldu",unsupportedImage:"Bu görsel türü desteklenmiyor. PNG, JPEG veya WebP kullanın.",healthError:"AryAI'ye bağlanılamadı. Worker dağıtımını kontrol edip tekrar deneyin."
    },

    de: {
      workspace:"KI-ARBEITSBEREICH",newChat:"Neuer Chat",history:"Letzte Unterhaltungen",personalSpace:"Persönlicher Bereich",assistantTitle:"Dein KI-Assistent",assistantSubtitle:"Frage, erstelle und entdecke mit AryAI",cloudConnected:"Mit der Cloud verbunden",chatMode:"◉ Chat",imageMode:"✦ Bild erstellen",welcomeTitle:"Was können wir heute gestalten?",welcomeText:"Stelle eine Frage, arbeite an Code oder wechsle zum Bildmodus.",thinking:"AryAI denkt nach…",chatPlaceholder:"Nachricht an AryAI…",imagePlaceholder:"Beschreibe das gewünschte Bild…",enterHint:"Enter zum Senden · Shift + Enter für eine neue Zeile",privacyHint:"Deine Chats werden auf diesem Gerät gespeichert",settings:"Einstellungen",displayName:"Anzeigename",namePlaceholder:"Dein Name",interfaceLanguage:"Sprache der Oberfläche",budgetSplit:"Bevorzugte tägliche Budgetaufteilung",textShare:"Text",imageShare:"Bilder",budgetNote:"Speichert nur deine bevorzugte Aufteilung. Cloudflare berechnet die tatsächliche Modellnutzung separat; diese Einstellung begrenzt nicht die Ausgaben beim Anbieter.",cancel:"Abbrechen",saveSettings:"Einstellungen speichern",you:"Du",guest:"Gast",attached:"Angehängt",remove:"Entfernen",fileTooLarge:"Maximal 2 MB pro Datei.",tooManyFiles:"Du kannst bis zu 5 Dateien anhängen.",totalTooLarge:"Die Gesamtgröße darf maximal 5 MB betragen.",textAttachment:"Textdatei bereit",imageAttachment:"Bild zur Analyse bereit",binaryAttachment:"Datei ausgewählt. AryAI kann Name und Typ sehen, dieses Format aber noch nicht lesen.",sendError:"AryAI konnte die Anfrage nicht abschließen.",stopped:"Generierung gestoppt.",imageFailed:"Bildgenerierung fehlgeschlagen.",emptyTitle:"Neue Unterhaltung",storageWarning:"Der lokale Verlaufsspeicher ist nicht verfügbar; der Chat bleibt nach dem Schließen möglicherweise nicht erhalten.",profileSaved:"Einstellungen gespeichert.",noChats:"Deine Unterhaltungen erscheinen hier.",deleteChat:"Löschen",chatWelcome:"Hallo! Ich bin AryAI. Woran möchtest du arbeiten?",imageCreated:"Bild erstellt",unsupportedImage:"Dieses Bildformat wird nicht unterstützt. Verwende PNG, JPEG oder WebP.",healthError:"Verbindung zu AryAI fehlgeschlagen. Überprüfe das Worker-Deployment."
    },

    fr: {
      workspace:"ESPACE DE TRAVAIL IA",newChat:"Nouvelle discussion",history:"Discussions récentes",personalSpace:"Espace personnel",assistantTitle:"Votre assistant IA",assistantSubtitle:"Posez des questions et créez avec AryAI",cloudConnected:"Connecté au cloud",chatMode:"◉ Discussion",imageMode:"✦ Créer une image",welcomeTitle:"Que pouvons-nous créer aujourd’hui ?",welcomeText:"Posez une question, travaillez sur du code ou passez au mode image.",thinking:"AryAI réfléchit…",chatPlaceholder:"Écrivez à AryAI…",imagePlaceholder:"Décrivez l’image à créer…",enterHint:"Entrée pour envoyer · Maj + Entrée pour une nouvelle ligne",privacyHint:"Vos discussions sont enregistrées sur cet appareil",settings:"Paramètres",displayName:"Nom affiché",namePlaceholder:"Votre nom",interfaceLanguage:"Langue de l’interface",budgetSplit:"Répartition préférée du budget quotidien",textShare:"Texte",imageShare:"Images",budgetNote:"Cette option enregistre uniquement votre préférence. Cloudflare facture séparément l’utilisation réelle des modèles ; elle ne limite pas les dépenses chez le fournisseur.",cancel:"Annuler",saveSettings:"Enregistrer",you:"Vous",guest:"Invité",attached:"Joint",remove:"Retirer",fileTooLarge:"2 Mo maximum par fichier.",tooManyFiles:"Vous pouvez joindre jusqu’à 5 fichiers.",totalTooLarge:"La taille totale doit être de 5 Mo maximum.",textAttachment:"Fichier texte prêt",imageAttachment:"Image prête à analyser",binaryAttachment:"Fichier sélectionné. AryAI peut voir son nom et son type, mais ne peut pas encore lire ce format.",sendError:"AryAI n’a pas pu terminer la demande.",stopped:"Génération arrêtée.",imageFailed:"Échec de la génération d’image.",emptyTitle:"Nouvelle discussion",storageWarning:"Le stockage local est indisponible ; la discussion pourrait ne pas être conservée après fermeture.",profileSaved:"Paramètres enregistrés.",noChats:"Vos discussions apparaîtront ici.",deleteChat:"Supprimer",chatWelcome:"Bonjour ! Je suis AryAI. Sur quoi voulez-vous travailler ?",imageCreated:"Image créée",unsupportedImage:"Ce format d’image n’est pas pris en charge. Utilisez PNG, JPEG ou WebP.",healthError:"Impossible de joindre AryAI. Vérifiez le déploiement du Worker."
    },

    es: {
      workspace:"ESPACIO DE TRABAJO IA",newChat:"Nuevo chat",history:"Conversaciones recientes",personalSpace:"Espacio personal",assistantTitle:"Tu asistente de IA",assistantSubtitle:"Pregunta, crea y explora con AryAI",cloudConnected:"Conectado a la nube",chatMode:"◉ Chat",imageMode:"✦ Crear imagen",welcomeTitle:"¿Qué podemos crear hoy?",welcomeText:"Haz una pregunta, trabaja con código o cambia al modo de imagen.",thinking:"AryAI está pensando…",chatPlaceholder:"Escribe a AryAI…",imagePlaceholder:"Describe la imagen que quieres crear…",enterHint:"Enter para enviar · Shift + Enter para una nueva línea",privacyHint:"Tus chats se guardan en este dispositivo",settings:"Configuración",displayName:"Nombre visible",namePlaceholder:"Tu nombre",interfaceLanguage:"Idioma de la interfaz",budgetSplit:"Preferencia de reparto del presupuesto diario",textShare:"Texto",imageShare:"Imágenes",budgetNote:"Esto guarda tu reparto preferido. Cloudflare factura el uso real del modelo por separado; esta opción no impone un límite de gasto al proveedor.",cancel:"Cancelar",saveSettings:"Guardar ajustes",you:"Tú",guest:"Invitado",attached:"Adjunto",remove:"Quitar",fileTooLarge:"Máximo 2 MB por archivo.",tooManyFiles:"Puedes adjuntar hasta 5 archivos.",totalTooLarge:"El tamaño total debe ser de 5 MB o menos.",textAttachment:"Archivo de texto listo",imageAttachment:"Imagen lista para analizar",binaryAttachment:"Archivo seleccionado. AryAI ve su nombre y tipo, pero aún no puede leer este formato.",sendError:"AryAI no pudo completar la solicitud.",stopped:"Generación detenida.",imageFailed:"Error al generar la imagen.",emptyTitle:"Nueva conversación",storageWarning:"El almacenamiento local no está disponible; el chat podría no conservarse al cerrar la página.",profileSaved:"Ajustes guardados.",noChats:"Tus conversaciones aparecerán aquí.",deleteChat:"Eliminar",chatWelcome:"¡Hola! Soy AryAI. ¿En qué quieres trabajar?",imageCreated:"Imagen creada",unsupportedImage:"Este tipo de imagen no es compatible. Usa PNG, JPEG o WebP.",healthError:"No se pudo conectar con AryAI. Comprueba el despliegue del Worker."
    },

    ru: {
      workspace:"РАБОЧЕЕ ПРОСТРАНСТВО ИИ",newChat:"Новый чат",history:"Недавние беседы",personalSpace:"Личное пространство",assistantTitle:"Ваш ИИ-помощник",assistantSubtitle:"Спрашивайте, создавайте и исследуйте с AryAI",cloudConnected:"Подключено к облаку",chatMode:"◉ Чат",imageMode:"✦ Создать изображение",welcomeTitle:"Что создадим сегодня?",welcomeText:"Задайте вопрос, поработайте с кодом или переключитесь в режим изображений.",thinking:"AryAI думает…",chatPlaceholder:"Сообщение для AryAI…",imagePlaceholder:"Опишите изображение…",enterHint:"Enter — отправить · Shift + Enter — новая строка",privacyHint:"Чаты сохраняются на этом устройстве",settings:"Настройки",displayName:"Отображаемое имя",namePlaceholder:"Ваше имя",interfaceLanguage:"Язык интерфейса",budgetSplit:"Предпочтительное распределение дневного бюджета",textShare:"Текст",imageShare:"Изображения",budgetNote:"Сохраняется только выбранное распределение. Cloudflare отдельно учитывает фактическое использование моделей; эта настройка не ограничивает расходы на стороне провайдера.",cancel:"Отмена",saveSettings:"Сохранить",you:"Вы",guest:"Гость",attached:"Прикреплено",remove:"Убрать",fileTooLarge:"Максимум 2 МБ на файл.",tooManyFiles:"Можно прикрепить не более 5 файлов.",totalTooLarge:"Общий размер файлов не должен превышать 5 МБ.",textAttachment:"Текстовый файл готов",imageAttachment:"Изображение готово к анализу",binaryAttachment:"Файл выбран. AryAI видит его имя и тип, но пока не может прочитать этот формат.",sendError:"AryAI не удалось выполнить запрос.",stopped:"Генерация остановлена.",imageFailed:"Не удалось создать изображение.",emptyTitle:"Новый чат",storageWarning:"Локальное хранилище истории недоступно; чат может не сохраниться после закрытия страницы.",profileSaved:"Настройки сохранены.",noChats:"Здесь появятся ваши беседы.",deleteChat:"Удалить",chatWelcome:"Здравствуйте! Я AryAI. Над чем будем работать?",imageCreated:"Изображение создано",unsupportedImage:"Этот формат изображения не поддерживается. Используйте PNG, JPEG или WebP.",healthError:"Не удалось подключиться к AryAI. Проверьте публикацию Worker."
    },

    zh: {
      workspace:"AI 工作空间",newChat:"新建聊天",history:"最近对话",personalSpace:"个人空间",assistantTitle:"你的 AI 助手",assistantSubtitle:"使用 AryAI 提问、创作和探索",cloudConnected:"云端已连接",chatMode:"◉ 聊天",imageMode:"✦ 创建图像",welcomeTitle:"今天想创作什么？",welcomeText:"提出问题、编写代码，或切换到图像模式创作新内容。",thinking:"AryAI 正在思考…",chatPlaceholder:"给 AryAI 发送消息…",imagePlaceholder:"描述你想生成的图像…",enterHint:"Enter 发送 · Shift + Enter 换行",privacyHint:"聊天记录保存在此设备",settings:"设置",displayName:"显示名称",namePlaceholder:"你的名字",interfaceLanguage:"界面语言",budgetSplit:"每日预算分配偏好",textShare:"文本",imageShare:"图像",budgetNote:"这里只保存你偏好的分配比例。Cloudflare 会单独计算模型的实际用量；此设置不会限制服务商端的支出。",cancel:"取消",saveSettings:"保存设置",you:"你",guest:"访客",attached:"已附加",remove:"移除",fileTooLarge:"每个文件最大 2 MB。",tooManyFiles:"最多可附加 5 个文件。",totalTooLarge:"文件总大小不得超过 5 MB。",textAttachment:"文本文件已就绪",imageAttachment:"图像已准备好进行分析",binaryAttachment:"已选择文件。AryAI 可以看到文件名和类型，但暂时无法读取此格式。",sendError:"AryAI 无法完成请求。",stopped:"已停止生成。",imageFailed:"图像生成失败。",emptyTitle:"新对话",storageWarning:"本地历史记录存储不可用；关闭页面后聊天可能不会保留。",profileSaved:"设置已保存。",noChats:"你的对话会显示在这里。",deleteChat:"删除",chatWelcome:"你好！我是 AryAI。今天想处理什么？",imageCreated:"图像已创建",unsupportedImage:"不支持此图像格式。请使用 PNG、JPEG 或 WebP。",healthError:"无法连接到 AryAI。请检查 Worker 部署并重试。"
    },

    ja: {
      workspace:"AI ワークスペース",newChat:"新しいチャット",history:"最近の会話",personalSpace:"個人スペース",assistantTitle:"あなたの AI アシスタント",assistantSubtitle:"AryAI で質問、作成、探索",cloudConnected:"クラウド接続済み",chatMode:"◉ チャット",imageMode:"✦ 画像を作成",welcomeTitle:"今日は何を作りましょう？",welcomeText:"質問したり、コードに取り組んだり、画像モードで新しい作品を作成できます。",thinking:"AryAI が考えています…",chatPlaceholder:"AryAI にメッセージ…",imagePlaceholder:"作成したい画像を説明してください…",enterHint:"Enter で送信 · Shift + Enter で改行",privacyHint:"チャットはこの端末に保存されます",settings:"設定",displayName:"表示名",namePlaceholder:"名前",interfaceLanguage:"表示言語",budgetSplit:"1日の予算配分の設定",textShare:"テキスト",imageShare:"画像",budgetNote:"希望する配分を保存します。実際のモデル使用量は Cloudflare が別途課金します。この設定はプロバイダー側の支出上限ではありません。",cancel:"キャンセル",saveSettings:"設定を保存",you:"あなた",guest:"ゲスト",attached:"添付済み",remove:"削除",fileTooLarge:"ファイルは 1 件あたり 2 MB 以下にしてください。",tooManyFiles:"添付できるファイルは最大 5 件です。",totalTooLarge:"合計ファイルサイズは 5 MB 以下にしてください。",textAttachment:"テキストファイルの準備完了",imageAttachment:"画像解析の準備完了",binaryAttachment:"ファイルを選択しました。AryAI は名前と種類を確認できますが、この形式はまだ読み取れません。",sendError:"AryAI はリクエストを完了できませんでした。",stopped:"生成を停止しました。",imageFailed:"画像生成に失敗しました。",emptyTitle:"新しい会話",storageWarning:"ローカル履歴ストレージを利用できません。ページを閉じると会話が残らない場合があります。",profileSaved:"設定を保存しました。",noChats:"会話がここに表示されます。",deleteChat:"削除",chatWelcome:"こんにちは！AryAI です。何に取り組みますか？",imageCreated:"画像を作成しました",unsupportedImage:"この画像形式には対応していません。PNG、JPEG、WebP を使用してください。",healthError:"AryAI に接続できません。Worker のデプロイを確認してください。"
    },

    ko: {
      workspace:"AI 작업 공간",newChat:"새 채팅",history:"최근 대화",personalSpace:"개인 공간",assistantTitle:"나의 AI 도우미",assistantSubtitle:"AryAI와 질문하고 만들고 탐색하세요",cloudConnected:"클라우드 연결됨",chatMode:"◉ 채팅",imageMode:"✦ 이미지 만들기",welcomeTitle:"오늘 무엇을 만들어 볼까요?",welcomeText:"질문하거나 코드를 작성하거나 이미지 모드로 전환해 새 작품을 만드세요.",thinking:"AryAI가 생각 중…",chatPlaceholder:"AryAI에게 메시지 보내기…",imagePlaceholder:"만들고 싶은 이미지를 설명하세요…",enterHint:"Enter 전송 · Shift + Enter 줄 바꿈",privacyHint:"채팅은 이 기기에 저장됩니다",settings:"설정",displayName:"표시 이름",namePlaceholder:"이름",interfaceLanguage:"인터페이스 언어",budgetSplit:"일일 예산 분배 설정",textShare:"텍스트",imageShare:"이미지",budgetNote:"선호하는 분배 비율만 저장합니다. 실제 모델 사용량은 Cloudflare에서 별도로 청구하며, 이 설정은 공급자 측 지출 한도를 적용하지 않습니다.",cancel:"취소",saveSettings:"설정 저장",you:"나",guest:"게스트",attached:"첨부됨",remove:"삭제",fileTooLarge:"파일당 최대 2MB입니다.",tooManyFiles:"최대 5개 파일을 첨부할 수 있습니다.",totalTooLarge:"전체 파일 크기는 5MB 이하여야 합니다.",textAttachment:"텍스트 파일 준비됨",imageAttachment:"이미지 분석 준비됨",binaryAttachment:"파일을 선택했습니다. AryAI는 파일 이름과 유형을 볼 수 있지만 아직 이 형식을 읽을 수 없습니다.",sendError:"AryAI가 요청을 완료하지 못했습니다.",stopped:"생성을 중지했습니다.",imageFailed:"이미지 생성에 실패했습니다.",emptyTitle:"새 대화",storageWarning:"로컬 기록 저장소를 사용할 수 없습니다. 페이지를 닫으면 대화가 저장되지 않을 수 있습니다.",profileSaved:"설정을 저장했습니다.",noChats:"대화가 여기에 표시됩니다.",deleteChat:"삭제",chatWelcome:"안녕하세요! AryAI입니다. 무엇을 도와드릴까요?",imageCreated:"이미지를 만들었습니다",unsupportedImage:"지원하지 않는 이미지 형식입니다. PNG, JPEG 또는 WebP를 사용하세요.",healthError:"AryAI에 연결할 수 없습니다. Worker 배포를 확인하고 다시 시도하세요."
    },

    it: {
      workspace:"SPAZIO DI LAVORO IA",newChat:"Nuova chat",history:"Conversazioni recenti",personalSpace:"Spazio personale",assistantTitle:"Il tuo assistente IA",assistantSubtitle:"Chiedi, crea ed esplora con AryAI",cloudConnected:"Connesso al cloud",chatMode:"◉ Chat",imageMode:"✦ Crea immagine",welcomeTitle:"Cosa possiamo creare oggi?",welcomeText:"Fai una domanda, lavora sul codice o passa alla modalità immagine.",thinking:"AryAI sta pensando…",chatPlaceholder:"Scrivi ad AryAI…",imagePlaceholder:"Descrivi l'immagine da creare…",enterHint:"Invio per inviare · Maiusc + Invio per andare a capo",privacyHint:"Le chat sono salvate su questo dispositivo",settings:"Impostazioni",displayName:"Nome visualizzato",namePlaceholder:"Il tuo nome",interfaceLanguage:"Lingua dell'interfaccia",budgetSplit:"Preferenza di ripartizione del budget giornaliero",textShare:"Testo",imageShare:"Immagini",budgetNote:"Salva solo la ripartizione preferita. Cloudflare addebita separatamente l'utilizzo effettivo dei modelli; questa opzione non impone un limite di spesa lato provider.",cancel:"Annulla",saveSettings:"Salva impostazioni",you:"Tu",guest:"Ospite",attached:"Allegato",remove:"Rimuovi",fileTooLarge:"Massimo 2 MB per file.",tooManyFiles:"Puoi allegare fino a 5 file.",totalTooLarge:"La dimensione totale deve essere al massimo 5 MB.",textAttachment:"File di testo pronto",imageAttachment:"Immagine pronta per l'analisi",binaryAttachment:"File selezionato. AryAI può vedere nome e tipo, ma non può ancora leggere questo formato.",sendError:"AryAI non è riuscito a completare la richiesta.",stopped:"Generazione interrotta.",imageFailed:"Generazione immagine non riuscita.",emptyTitle:"Nuova conversazione",storageWarning:"L'archiviazione locale della cronologia non è disponibile; la chat potrebbe non essere conservata dopo la chiusura.",profileSaved:"Impostazioni salvate.",noChats:"Le tue conversazioni appariranno qui.",deleteChat:"Elimina",chatWelcome:"Ciao! Sono AryAI. Su cosa vuoi lavorare?",imageCreated:"Immagine creata",unsupportedImage:"Questo formato immagine non è supportato. Usa PNG, JPEG o WebP.",healthError:"Impossibile connettersi ad AryAI. Controlla la distribuzione del Worker."
    }
  };

  let db = null;
  let storageAvailable = true;

  let conversations = [];
  let chatHistory = [];
  let currentChatId = null;
  let pendingAttachments = [];

  let activeController = null;
  let isSending = false;
  let currentMode = "chat";
  let toastTimer = null;

  let profile = {
    name: "",
    language: "en",
    textShare: 50
  };

  let currentLanguage = "en";
    function t(key) {
    return (
      (LANGUAGES[currentLanguage] &&
        LANGUAGES[currentLanguage][key]) ||
      LANGUAGES.en[key] ||
      key
    );
  }

  function makeId() {
    return `${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 10)}`;
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      el.toast.classList.remove("show");
    }, 2600);
  }

  function setNotice(message = "") {
    el.notice.textContent = message;
  }

  function translateInterface() {
    const dict = LANGUAGES[currentLanguage] || LANGUAGES.en;

    document.documentElement.lang = currentLanguage;

    document.documentElement.dir =
      ["fa", "ar"].includes(currentLanguage)
        ? "rtl"
        : "ltr";

    document.querySelectorAll("[data-i18n]").forEach(node => {
      const key = node.getAttribute("data-i18n");

      if (dict[key]) {
        node.textContent = dict[key];
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(node => {
      const key = node.getAttribute("data-i18n-placeholder");

      if (dict[key]) {
        node.setAttribute("placeholder", dict[key]);
      }
    });

    el.userInput.placeholder =
      currentMode === "image"
        ? t("imagePlaceholder")
        : t("chatPlaceholder");

    renderConversations();
    renderChat();
    renderAttachmentChips();
    updateProfileBadge();
  }

  function openDatabase() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) {
        return reject(new Error("IndexedDB unavailable"));
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const database = request.result;

        if (!database.objectStoreNames.contains("conversations")) {
          database.createObjectStore("conversations", {
            keyPath: "id"
          });
        }

        if (!database.objectStoreNames.contains("settings")) {
          database.createObjectStore("settings", {
            keyPath: "key"
          });
        }
      };

      request.onsuccess = () => {
        const database = request.result;

        database.onversionchange = () => {
          database.close();
        };

        resolve(database);
      };

      request.onerror = () => {
        reject(
          request.error ||
          new Error("Could not open local database")
        );
      };

      request.onblocked = () => {
        reject(
          new Error("Database upgrade is blocked by another tab")
        );
      };
    });
  }

  function dbRequest(storeName, mode, action) {
    return new Promise((resolve, reject) => {
      if (!db) {
        return reject(new Error("Database is unavailable"));
      }

      let transaction;

      try {
        transaction = db.transaction(storeName, mode);

        const request = action(
          transaction.objectStore(storeName)
        );

        let result;

        request.onsuccess = () => {
          result = request.result;
        };

        request.onerror = () => {
          reject(
            request.error ||
            new Error("Database request failed")
          );
        };

        transaction.oncomplete = () => {
          resolve(result);
        };

        transaction.onerror = () => {
          reject(
            transaction.error ||
            new Error("Database transaction failed")
          );
        };

        transaction.onabort = () => {
          reject(
            transaction.error ||
            new Error("Database transaction aborted")
          );
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  async function loadAllConversations() {
    if (db) {
      try {
        return await dbRequest(
          "conversations",
          "readonly",
          store => store.getAll()
        );
      } catch (error) {
        console.warn(
          "AryAI database read failed; using local fallback.",
          error
        );
      }
    }

    try {
      const saved = JSON.parse(
        localStorage.getItem(LOCAL_CHATS_KEY) || "[]"
      );

      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  async function persistConversation(conversation) {
    let persisted = false;

    if (db) {
      try {
        await dbRequest(
          "conversations",
          "readwrite",
          store => store.put(conversation)
        );

        persisted = true;
      } catch (error) {
        console.warn(
          "AryAI database save failed; using local fallback.",
          error
        );
      }
    }

    if (!persisted) {
      try {
        const list = conversations.filter(
          item => item.id !== conversation.id
        );

        list.unshift(conversation);

        localStorage.setItem(
          LOCAL_CHATS_KEY,
          JSON.stringify(list.slice(0, 100))
        );

        persisted = true;
      } catch (error) {
        storageAvailable = false;

        console.warn(
          "AryAI local fallback save failed.",
          error
        );
      }
    }

    return persisted;
  }

  async function deletePersistedConversation(id) {
    if (db) {
      try {
        await dbRequest(
          "conversations",
          "readwrite",
          store => store.delete(id)
        );

        return;
      } catch (error) {
        console.warn(
          "Could not delete from IndexedDB; trying fallback.",
          error
        );
      }
    }

    try {
      const list = JSON.parse(
        localStorage.getItem(LOCAL_CHATS_KEY) || "[]"
      );

      localStorage.setItem(
        LOCAL_CHATS_KEY,
        JSON.stringify(
          list.filter(item => item.id !== id)
        )
      );
    } catch (error) {
      console.warn("Could not delete local chat.", error);
    }
  }

  async function saveSetting(key, value) {
    if (db) {
      try {
        await dbRequest(
          "settings",
          "readwrite",
          store => store.put({ key, value })
        );

        return true;
      } catch (error) {
        console.warn(
          "Settings database save failed.",
          error
        );
      }
    }

    try {
      if (key === "profile") {
        localStorage.setItem(
          LOCAL_PROFILE_KEY,
          JSON.stringify(value)
        );
      }

      return true;
    } catch {
      return false;
    }
  }

  async function loadSetting(key) {
    if (db) {
      try {
        const result = await dbRequest(
          "settings",
          "readonly",
          store => store.get(key)
        );

        if (result) {
          return result.value;
        }
      } catch (error) {
        console.warn(
          "Settings database read failed.",
          error
        );
      }
    }

    if (key === "profile") {
      try {
        return JSON.parse(
          localStorage.getItem(LOCAL_PROFILE_KEY) || "null"
        );
      } catch {
        return null;
      }
    }

    return null;
  }

  async function saveCurrentConversation() {
    if (!currentChatId) return;

    const firstUser = chatHistory.find(
      message => message.role === "user"
    );

    const titleText = firstUser
      ? String(firstUser.content || "").trim()
      : t("emptyTitle");

    const conversation = {
      id: currentChatId,
      title:
        titleText.length > 42
          ? `${titleText.slice(0, 42)}…`
          : (titleText || t("emptyTitle")),
      messages: chatHistory.slice(-MAX_HISTORY_MESSAGES),
      updatedAt: Date.now()
    };

    const index = conversations.findIndex(
      item => item.id === currentChatId
    );

    if (index >= 0) {
      conversations[index] = conversation;
    } else {
      conversations.unshift(conversation);
    }

    conversations.sort(
      (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)
    );

    await persistConversation(conversation);

    renderConversations();

    if (!storageAvailable) {
      setNotice(t("storageWarning"));
    }
  }

  function renderConversations() {
    el.conversationList.replaceChildren();

    if (conversations.length === 0) {
      const empty = document.createElement("div");

      empty.className = "profile-caption";
      empty.style.padding = "8px";
      empty.textContent = t("noChats");

      el.conversationList.appendChild(empty);
      return;
    }

    for (const conversation of conversations) {
      const button = document.createElement("button");

      button.type = "button";

      button.className =
        `conversation-item${
          conversation.id === currentChatId ? " active" : ""
        }`;

      button.textContent =
        conversation.title || t("emptyTitle");

      button.title = button.textContent;

      button.addEventListener("click", () => {
        selectConversation(conversation.id);
      });

      el.conversationList.appendChild(button);
    }
  }

  function updateProfileBadge() {
    const label = profile.name.trim() || t("guest");

    el.sidebarUserName.textContent = label;

    el.profileAvatar.textContent =
      Array.from(label)[0] || "A";
  }

  function addMessageNode(message) {
    const article = document.createElement("article");

    article.className =
      `message ${
        message.role === "user"
          ? "user"
          : "assistant"
      }`;

    const meta = document.createElement("div");

    meta.className = "message-meta";

    meta.textContent =
      message.role === "user"
        ? (profile.name.trim() || t("you"))
        : "AryAI";

    article.appendChild(meta);

    if (message.content) {
      const text = document.createElement("div");

      text.className = "message-text";

      text.textContent =
        message.displayContent || message.content;

      article.appendChild(text);
    }

    if (message.imageData) {
      const image = document.createElement("img");

      image.className = "message-image";
      image.alt = t("imageCreated");
      image.src = message.imageData;

      article.appendChild(image);

      const download = document.createElement("a");

      download.className = "download-link";
      download.href = message.imageData;
      download.download = `aryai-${Date.now()}.jpg`;
      download.textContent = "↓ Download image";

      article.appendChild(download);
    }

    el.chatMessages.appendChild(article);

    return article;
  }

  function renderChat() {
    el.chatMessages.replaceChildren();

    if (!chatHistory.length) {
      const welcome = document.createElement("div");

      welcome.className = "welcome";
      welcome.id = "welcome-panel";

      const icon = document.createElement("div");
      icon.className = "welcome-icon";
      icon.textContent = "✧";

      const title = document.createElement("h1");
      title.textContent = t("welcomeTitle");

      const description = document.createElement("p");
      description.textContent = t("welcomeText");

      welcome.append(icon, title, description);

      el.chatMessages.appendChild(welcome);
    } else {
      for (const message of chatHistory) {
        addMessageNode(message);
      }
    }

    scrollToBottom();
  }

  function scrollToBottom() {
    el.chatMessages.scrollTop =
      el.chatMessages.scrollHeight;
  }

  async function newConversation() {
    if (isSending) {
      stopGeneration();
      return;
    }

    currentChatId = makeId();
    chatHistory = [];
    pendingAttachments = [];

    renderAttachmentChips();
    renderChat();
    renderConversations();

    await saveCurrentConversation();

    el.sidebar.classList.remove("open");
    el.userInput.focus();
  }

  async function selectConversation(id) {
    if (isSending) {
      stopGeneration();
      return;
    }

    const conversation = conversations.find(
      item => item.id === id
    );

    if (!conversation) return;

    currentChatId = id;

    chatHistory = Array.isArray(conversation.messages)
      ? conversation.messages
      : [];

    pendingAttachments = [];

    renderAttachmentChips();
    renderConversations();
    renderChat();

    el.sidebar.classList.remove("open");
  }

  async function deleteCurrentConversation() {
    if (isSending || !currentChatId) return;

    const id = currentChatId;

    await deletePersistedConversation(id);

    conversations = conversations.filter(
      item => item.id !== id
    );

    currentChatId = null;
    chatHistory = [];

    await newConversation();
  }

  function updateSplitLabels() {
    const text = Number(el.textShare.value) || 50;
    const image = 100 - text;

    el.splitLabel.textContent =
      `${text}% / ${image}%`;

    el.textShareValue.textContent = `${text}%`;
    el.imageShareValue.textContent = `${image}%`;

    el.splitTextBar.style.width = `${text}%`;
  }

  function openSettings() {
    el.userName.value = profile.name || "";
    el.language.value = profile.language || "en";
    el.textShare.value = String(profile.textShare || 50);

    updateSplitLabels();

    el.settingsModal.classList.add("open");
    el.userName.focus();
  }

  function closeSettings() {
    el.settingsModal.classList.remove("open");
  }

  async function saveSettings() {
    const selectedLanguage =
      LANGUAGES[el.language.value]
        ? el.language.value
        : "en";

    profile = {
      name: el.userName.value.trim().slice(0, 80),
      language: selectedLanguage,
      textShare: Math.min(
        90,
        Math.max(10, Number(el.textShare.value) || 50)
      )
    };

    await saveSetting("profile", profile);

    currentLanguage = profile.language;

    translateInterface();

    await saveCurrentConversation();

    closeSettings();

    showToast(t("profileSaved"));
  }

  function isTextFile(file) {
    const extension = (
      file.name.split(".").pop() || ""
    ).toLowerCase();

    const textExtensions = new Set([
      "txt", "md", "markdown", "csv", "tsv",
      "json", "jsonl", "xml", "html", "htm",
      "css", "js", "mjs", "cjs", "ts", "tsx",
      "jsx", "py", "bat", "cmd", "ps1", "sh",
      "yml", "yaml", "toml", "ini", "log", "sql",
      "java", "c", "h", "cpp", "hpp", "cs",
      "go", "rs", "php", "rb", "swift", "kt"
    ]);

    return (
      file.type.startsWith("text/") ||
      [
        "application/json",
        "application/xml",
        "application/javascript"
      ].includes(file.type) ||
      textExtensions.has(extension)
    );
  }

  function readAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        resolve(String(reader.result || ""));
      };

      reader.onerror = () => {
        reject(reader.error || new Error("File read failed"));
      };

      reader.readAsDataURL(file);
    });
  }

  async function addSelectedFiles(fileList) {
    const files = Array.from(fileList || []);

    if (!files.length) return;

    if (pendingAttachments.length + files.length > MAX_FILES) {
      showToast(t("tooManyFiles"));
      el.fileInput.value = "";
      return;
    }

    const pendingBytes = pendingAttachments.reduce(
      (sum, file) => sum + file.size,
      0
    );

    let addedBytes = 0;
    const prepared = [];

    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        showToast(t("fileTooLarge"));
        continue;
      }

      addedBytes += file.size;

      if (
        pendingBytes + addedBytes >
        MAX_TOTAL_FILE_SIZE
      ) {
        showToast(t("totalTooLarge"));
        break;
      }

      try {
        const attachment = {
          id: makeId(),
          name: file.name,
          type: file.type || "application/octet-stream",
          size: file.size,
          kind: "binary",
          text: "",
          dataUrl: ""
        };

        if (isTextFile(file)) {
          const text = await file.text();

          attachment.kind = "text";
          attachment.text =
            text.slice(0, MAX_TEXT_FILE_CHARS);
        } else if (file.type.startsWith("image/")) {
          if (
            ![
              "image/png",
              "image/jpeg",
              "image/webp"
            ].includes(file.type)
          ) {
            showToast(t("unsupportedImage"));
          } else {
            attachment.kind = "image";
            attachment.dataUrl =
              await readAsDataURL(file);
          }
        }

        prepared.push(attachment);
      } catch (error) {
        console.warn(
          "Could not read attachment",
          file.name,
          error
        );

        showToast(
          `${file.name}: ${t("sendError")}`
        );
      }
    }

    pendingAttachments =
      pendingAttachments.concat(prepared);

    renderAttachmentChips();

    el.fileInput.value = "";
  }

  function renderAttachmentChips() {
    el.attachmentList.replaceChildren();

    pendingAttachments.forEach(attachment => {
      const chip = document.createElement("div");

      chip.className = "file-chip";

      const label = document.createElement("span");

      label.textContent =
        `${attachment.name} · ${formatBytes(attachment.size)}`;

      const remove = document.createElement("button");

      remove.type = "button";
      remove.textContent = "×";
      remove.title = t("remove");

      remove.setAttribute(
        "aria-label",
        `${t("remove")} ${attachment.name}`
      );

      remove.addEventListener("click", () => {
        pendingAttachments =
          pendingAttachments.filter(
            item => item.id !== attachment.id
          );

        renderAttachmentChips();
      });

      chip.append(label, remove);

      el.attachmentList.appendChild(chip);
    });
  }

  function formatBytes(bytes) {
    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function setSending(value) {
    isSending = value;

    el.typing.classList.toggle(
      "visible",
      value && currentMode === "chat"
    );

    el.sendButton.classList.toggle("stop", value);

    el.sendButton.textContent =
      value ? "■" : "↑";

    el.sendButton.title =
      value ? t("stopped") : "Send";

    el.sendButton.setAttribute(
      "aria-label",
      value ? "Stop generation" : "Send"
    );
  }

  function stopGeneration() {
    if (activeController) {
      activeController.abort();
      activeController = null;
    }
  }
    function extractStreamText(parsed) {
    if (!parsed || typeof parsed !== "object") {
      return "";
    }

    if (parsed.error) {
      throw new Error(
        parsed.error.message || "Model stream error"
      );
    }

    if (typeof parsed.response === "string") {
      return parsed.response;
    }

    const choice =
      parsed.choices && parsed.choices[0];

    if (
      choice &&
      typeof choice.delta?.content === "string"
    ) {
      return choice.delta.content;
    }

    if (
      choice &&
      typeof choice.message?.content === "string"
    ) {
      return choice.message.content;
    }

    if (typeof parsed.output_text === "string") {
      return parsed.output_text;
    }

    return "";
  }

  async function readSSE(response, onText, signal) {
    if (!response.ok) {
      let message =
        `${t("sendError")} (${response.status})`;

      try {
        const data = await response.json();

        message =
          data.error?.message ||
          data.message ||
          message;
      } catch {
        // Keep the readable fallback.
      }

      throw new Error(message);
    }

    if (!response.body) {
      throw new Error(
        "The server returned an empty response stream."
      );
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = "";
    let fullText = "";
    let doneSeen = false;

    const consumeEvent = eventText => {
      const dataLines = eventText
        .split(/\r?\n/)
        .filter(line => line.startsWith("data:"))
        .map(line => line.slice(5).trim());

      if (!dataLines.length) return;

      const data = dataLines.join("\n");

      if (data === "[DONE]") {
        doneSeen = true;
        return;
      }

      try {
        const parsed = JSON.parse(data);
        const chunk = extractStreamText(parsed);

        if (chunk) {
          fullText += chunk;
          onText(fullText);
        }
      } catch (error) {
        if (error instanceof SyntaxError) {
          return;
        }

        throw error;
      }
    };

    try {
      while (!doneSeen) {
        if (signal.aborted) {
          throw new DOMException(
            "Aborted",
            "AbortError"
          );
        }

        const { value, done } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, {
          stream: true
        });

        const events = buffer.split(/\r?\n\r?\n/);

        buffer = events.pop() || "";

        for (const event of events) {
          consumeEvent(event);
        }
      }

      buffer += decoder.decode();

      if (buffer.trim()) {
        consumeEvent(buffer);
      }
    } finally {
      try {
        await reader.cancel();
      } catch {
        // Stream already closed.
      }

      try {
        reader.releaseLock();
      } catch {
        // Ignore an already released lock.
      }
    }

    return fullText;
  }

  function buildAttachmentPrompt(attachments) {
    const parts = [];

    for (const attachment of attachments) {
      if (
        attachment.kind === "text" &&
        attachment.text
      ) {
        parts.push(
          `\n\n[Attached text file: ${attachment.name}]\n${attachment.text}`
        );
      } else if (attachment.kind === "binary") {
        parts.push(
          `\n\n[Attached file: ${attachment.name}; MIME type: ${attachment.type}; size: ${attachment.size} bytes. Its contents could not be parsed by this version of AryAI.]`
        );
      }
    }

    return parts.join("");
  }

  async function sendChatMessage() {
    const prompt = el.userInput.value.trim();

    if (!prompt && pendingAttachments.length === 0) {
      return;
    }

    const attachments = pendingAttachments.slice();

    const promptText =
      prompt || "Please inspect the attached file(s).";

    const attachmentPrompt =
      buildAttachmentPrompt(attachments);

    const displayed =
      promptText +
      attachments
        .map(file => `\n[${t("attached")}: ${file.name}]`)
        .join("");

    const userMessage = {
      role: "user",
      content: displayed + attachmentPrompt,
      displayContent: displayed
    };

    chatHistory.push(userMessage);

    pendingAttachments = [];

    renderAttachmentChips();

    el.userInput.value = "";
    el.userInput.style.height = "auto";

    renderChat();

    const assistantArticle =
      document.createElement("article");

    assistantArticle.className =
      "message assistant";

    const meta = document.createElement("div");

    meta.className = "message-meta";
    meta.textContent = "AryAI";

    const textNode = document.createElement("div");

    textNode.className = "message-text";

    assistantArticle.append(meta, textNode);

    el.chatMessages.appendChild(assistantArticle);

    scrollToBottom();

    const controller = new AbortController();

    activeController = controller;

    setSending(true);
    setNotice("");

    let partial = "";

    try {
      const payload = {
        messages: chatHistory
          .slice(-MAX_HISTORY_MESSAGES)
          .map(message => ({
            role: message.role,
            content: message.content
          })),

        profile: {
          name: profile.name,
          language: profile.language
        },

        attachments: attachments
          .filter(file => file.kind === "image")
          .map(file => ({
            name: file.name,
            type: file.type,
            size: file.size,
            kind: file.kind,
            dataUrl: file.dataUrl
          }))
      };

      const response = await fetch(
        new URL("/api/chat", window.location.origin),
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify(payload),

          signal: controller.signal
        }
      );

      partial = await readSSE(
        response,
        text => {
          partial = text;
          textNode.textContent = text;
          scrollToBottom();
        },
        controller.signal
      );

      if (!partial.trim()) {
        throw new Error(
          "AryAI returned an empty response. Check that the selected model is enabled for this account."
        );
      }

      chatHistory.push({
        role: "assistant",
        content: partial
      });

      await saveCurrentConversation();
    } catch (error) {
      if (error && error.name === "AbortError") {
        if (partial.trim()) {
          chatHistory.push({
            role: "assistant",
            content: partial
          });
        } else {
          assistantArticle.remove();
        }

        setNotice(t("stopped"));

        await saveCurrentConversation();
      } else {
        const message =
          error instanceof Error
            ? error.message
            : t("sendError");

        textNode.textContent = message;

        assistantArticle.classList.add(
          "error-message"
        );

        chatHistory.push({
          role: "assistant",
          content: message
        });

        setNotice(message);

        await saveCurrentConversation();

        console.error(
          "AryAI chat request failed:",
          error
        );
      }
    } finally {
      if (activeController === controller) {
        activeController = null;
      }

      setSending(false);

      el.userInput.focus();
    }
  }

  async function generateImage() {
    const prompt = el.userInput.value.trim();

    if (!prompt) return;

    el.userInput.value = "";
    el.userInput.style.height = "auto";

    chatHistory.push({
      role: "user",
      content: prompt
    });

    renderChat();

    const assistantArticle =
      document.createElement("article");

    assistantArticle.className =
      "message assistant";

    const meta = document.createElement("div");

    meta.className = "message-meta";
    meta.textContent = "AryAI · FLUX.1 schnell";

    const textNode = document.createElement("div");

    textNode.className = "message-text";
    textNode.textContent = t("thinking");

    assistantArticle.append(meta, textNode);

    el.chatMessages.appendChild(assistantArticle);

    scrollToBottom();

    const controller = new AbortController();

    activeController = controller;

    setSending(true);
    setNotice("");

    try {
      const response = await fetch(
        new URL("/api/image", window.location.origin),
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({ prompt }),

          signal: controller.signal
        }
      );

      if (!response.ok) {
        let message =
          `${t("imageFailed")} (${response.status})`;

        try {
          const data = await response.json();

          message =
            data.error?.message || message;
        } catch {
          // No JSON error body.
        }

        throw new Error(message);
      }

      const data = await response.json();

      if (
        typeof data.dataUrl !== "string" ||
        !data.dataUrl.startsWith("data:image/")
      ) {
        throw new Error(
          "The image service returned an invalid image."
        );
      }

      textNode.remove();

      const image = document.createElement("img");

      image.className = "message-image";
      image.alt = prompt;
      image.src = data.dataUrl;

      assistantArticle.appendChild(image);

      const download = document.createElement("a");

      download.className = "download-link";
      download.href = data.dataUrl;
      download.download = `aryai-${Date.now()}.jpg`;
      download.textContent = "↓ Download image";

      assistantArticle.appendChild(download);

      chatHistory.push({
        role: "assistant",
        content: `${t("imageCreated")}: ${prompt}`,
        imageData: data.dataUrl
      });

      await saveCurrentConversation();

      scrollToBottom();
    } catch (error) {
      if (error && error.name === "AbortError") {
        textNode.textContent = t("stopped");
      } else {
        textNode.textContent =
          error instanceof Error
            ? error.message
            : t("imageFailed");

        console.error(
          "AryAI image request failed:",
          error
        );

        setNotice(textNode.textContent);
      }

      chatHistory.push({
        role: "assistant",
        content: textNode.textContent
      });

      await saveCurrentConversation();
    } finally {
      if (activeController === controller) {
        activeController = null;
      }

      setSending(false);

      el.userInput.focus();
    }
  }
    async function handleSendClick() {
    if (isSending) {
      stopGeneration();
      return;
    }

    if (currentMode === "image") {
      await generateImage();
    } else {
      await sendChatMessage();
    }
  }

  function setMode(mode) {
    currentMode =
      mode === "image" ? "image" : "chat";

    el.modeChat.classList.toggle(
      "active",
      currentMode === "chat"
    );

    el.modeImage.classList.toggle(
      "active",
      currentMode === "image"
    );

    el.modeChat.setAttribute(
      "aria-selected",
      String(currentMode === "chat")
    );

    el.modeImage.setAttribute(
      "aria-selected",
      String(currentMode === "image")
    );

    el.userInput.placeholder =
      currentMode === "image"
        ? t("imagePlaceholder")
        : t("chatPlaceholder");

    el.attachButton.hidden =
      currentMode === "image";

    if (currentMode === "image") {
      setNotice(
        "FLUX.1 schnell · Image generation uses additional Workers AI usage."
      );
    } else {
      setNotice("");
    }

    el.userInput.focus();
  }

  function wireEvents() {
    $("#new-chat").addEventListener(
      "click",
      newConversation
    );

    $("#delete-chat").addEventListener(
      "click",
      deleteCurrentConversation
    );

    $("#settings-open").addEventListener(
      "click",
      openSettings
    );

    $("#sidebar-settings").addEventListener(
      "click",
      openSettings
    );

    $("#settings-close").addEventListener(
      "click",
      closeSettings
    );

    $("#settings-cancel").addEventListener(
      "click",
      closeSettings
    );

    $("#settings-save").addEventListener(
      "click",
      saveSettings
    );

    el.settingsModal.addEventListener(
      "click",
      event => {
        if (event.target === el.settingsModal) {
          closeSettings();
        }
      }
    );

    el.textShare.addEventListener(
      "input",
      updateSplitLabels
    );

    el.modeChat.addEventListener(
      "click",
      () => setMode("chat")
    );

    el.modeImage.addEventListener(
      "click",
      () => setMode("image")
    );

    el.sendButton.addEventListener(
      "click",
      handleSendClick
    );

    el.attachButton.addEventListener(
      "click",
      () => el.fileInput.click()
    );

    el.fileInput.addEventListener(
      "change",
      event => addSelectedFiles(event.target.files)
    );

    el.userInput.addEventListener(
      "input",
      () => {
        el.userInput.style.height = "auto";

        el.userInput.style.height =
          `${Math.min(
            el.userInput.scrollHeight,
            180
          )}px`;
      }
    );

    el.userInput.addEventListener(
      "keydown",
      event => {
        if (
          event.key === "Enter" &&
          !event.shiftKey
        ) {
          event.preventDefault();
          handleSendClick();
        }

        if (
          event.key === "Escape" &&
          isSending
        ) {
          stopGeneration();
        }
      }
    );

    $("#mobile-menu").addEventListener(
      "click",
      () => {
        el.sidebar.classList.toggle("open");
      }
    );

    document.addEventListener(
      "keydown",
      event => {
        if (event.key === "Escape") {
          closeSettings();
        }
      }
    );
  }

  async function initialize() {
    wireEvents();

    try {
      db = await openDatabase();
    } catch (error) {
      storageAvailable = false;

      console.warn(
        "AryAI IndexedDB unavailable; using localStorage fallback.",
        error
      );
    }

    const savedProfile =
      await loadSetting("profile");

    if (
      savedProfile &&
      typeof savedProfile === "object"
    ) {
      profile = {
        name:
          typeof savedProfile.name === "string"
            ? savedProfile.name.slice(0, 80)
            : "",

        language:
          LANGUAGES[savedProfile.language]
            ? savedProfile.language
            : "en",

        textShare: [
          10, 20, 30, 40, 50,
          60, 70, 80, 90
        ].includes(Number(savedProfile.textShare))
          ? Number(savedProfile.textShare)
          : 50
      };
    }

    currentLanguage = profile.language;

    el.userName.value = profile.name;
    el.language.value = profile.language;
    el.textShare.value = String(profile.textShare);

    updateSplitLabels();
    translateInterface();

    conversations = await loadAllConversations();

    conversations = conversations.filter(
      item =>
        item &&
        typeof item.id === "string" &&
        Array.isArray(item.messages)
    );

    conversations.sort(
      (a, b) =>
        (b.updatedAt || 0) -
        (a.updatedAt || 0)
    );

    if (conversations.length) {
      currentChatId = conversations[0].id;
      chatHistory = conversations[0].messages;
    } else {
      currentChatId = makeId();
      chatHistory = [];
    }

    renderConversations();
    renderChat();
    updateProfileBadge();

    if (!storageAvailable) {
      setNotice(t("storageWarning"));
    }
  }

  initialize().catch(error => {
    console.error(
      "AryAI initialization error:",
      error
    );

    setNotice(t("healthError"));
  });
})();
