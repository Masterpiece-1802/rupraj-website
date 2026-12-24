(() => {
  const STORAGE_KEY = 'rupraj_lang';
  const SUPPORTED = ['en', 'mr', 'hi'];
  const LANG_META = {
    en: { htmlLang: 'en-IN', code: 'EN' },
    mr: { htmlLang: 'mr-IN', code: 'मर' },
    hi: { htmlLang: 'hi-IN', code: 'हिं' },
  };

  const DICTS = {
    mr: {
      'common.skip': 'मुख्य मजकुरावर जा',
      'common.readNote': 'लेख वाचा →',
      'nav.home': 'मुख्यपृष्ठ',
      'nav.work': 'काम',
      'nav.services': 'सेवा',
      'nav.about': 'आमच्याबद्दल',
      'nav.notes': 'नोंदी',
      'nav.careers': 'करिअर',
      'nav.faq': 'प्रश्नोत्तरे',
      'nav.start': 'प्रकल्प सुरू करा',
      'nav.menu': 'मेनू',
      'nav.language': 'भाषा',
      'nav.theme': 'दिसणे',
      'theme.light': 'प्रकाश',
      'theme.dark': 'गडद',
      'badge.live': 'सुरू आहे',
      'badge.inDev': 'विकासात आहे',
      'filter.all': 'सर्व',
      'hero.eyebrow': 'स्वतंत्र वेब स्टुडिओ · जगभरात',
      'hero.h1': 'ज्या वेबसाइट्स एका ठिकाणासारख्या वाटतात.',
      'hero.sub': 'रूपराज हा एक स्वतंत्र वेब स्टुडिओ आहे. संस्था, सण-उत्सव आणि लक्षात राहणाऱ्या व्यवसायांसाठी येथे खास वेबसाइट्स तयार केल्या जातात.',
      'hero.ctaPrimary': 'प्रकल्प सुरू करा',
      'hero.ctaSecondary': 'सुरू असलेले काम पहा',
      'hero.sealSub': 'खास वेब स्टुडिओ',
      'hero.mono.proj': 'प्रकल्प',
      'hero.mono.reg': 'नोंदणीकृत',
      'hero.mono.global': 'जगभरात',
      'hero.meta.reg': 'MSME उद्यम नोंदणीकृत',
      'hero.meta.projects': 'स्टुडिओ प्रकल्प',
      'hero.meta.scope': 'भारत · जगभरात',
      'marquee.1': 'कस्टम वेबसाइट्स',
      'marquee.2': 'संस्था आणि एनजीओ वेबसाइट्स',
      'marquee.3': 'लँडिंग पेजेस',
      'marquee.4': 'पोर्टफोलिओ साइट्स',
      'marquee.5': 'सेलिब्रेशन वेबसाइट्स',
      'marquee.6': 'वेबसाइट नूतनीकरण',
      'marquee.7': 'होस्टिंग आणि देखभाल',
      'home.work.label': 'निवडक काम',
      'home.work.title': 'मी तयार केलेले काम',
      'home.work.lead': 'सुरुवातीपासून शेवटपर्यंत डिझाइन आणि तयार केलेले खरे प्रकल्प. कोणतेही बनावट आकडे नाहीत.',
      'home.work.all': 'सर्व प्रकल्प पहा →',
      'work.rolePrefix': 'माझी भूमिका:',
      'work.detailsLink': 'अधिक तपशील',
      'work.prem.kicker': 'संस्था वेबसाइट · नाशिक',
      'work.prem.heroDesc': 'सामाजिक उपक्रम, ग्रामीण शिक्षण, महिला उपजीविका आणि प्रेमांगण वृद्धाश्रम यासाठी शांत आणि स्पष्ट वेबसाइट.',
      'work.prem.summary': 'नाशिकमधील सामाजिक संस्थेसाठी सुरू असलेली वेबसाइट. यात प्रेमांगण वृद्धाश्रम, ग्रामीण शिक्षण, आरोग्य शिबिरे आणि महिला उपजीविका उपक्रमांची स्पष्ट मांडणी केली आहे.',
      'work.prem.role': 'रचना, डिझाइन, सर्व स्क्रीनसाठी बिल्ड आणि लाइव्ह लाँच.',
      'work.prem.full': 'नाशिकमधील सामाजिक संस्थेसाठी रूपराजने डिझाइन आणि विकसित केलेली वेबसाइट. यात प्रेमांगण वृद्धाश्रम, ग्रामीण शिक्षण सहाय्य, आरोग्य शिबिरे, महिला सक्षमीकरण आणि पर्यावरण संवर्धन उपक्रम सोप्या भाषेत मांडले आहेत.',
      'work.prem.scope': 'माहिती रचना, डिझाइन, सर्व स्क्रीनसाठी बिल्ड आणि लाइव्ह लाँच.',
      'work.wish.kicker': 'सेलिब्रेशन प्लॅटफॉर्म · प्रिव्ह्यू',
      'work.wish.heroDesc': 'आपल्या खास व्यक्तींसोबत आनंद साजरा करण्याची नवी पद्धत. आधी प्रसंग, नंतर नाते, नंतर टेम्पलेट.',
      'work.wish.summary': 'प्रसंगावर आधारित संवादात्मक सेलिब्रेशन वेबसाइट्ससाठी प्लॅटफॉर्म — आधी प्रसंग निवडा, मग नाते आणि मग टेम्पलेट. सध्या विकासात आहे.',
      'work.wish.role': 'संकल्पना, प्रसंग-आधारित प्रवाह, डिझाइन आणि सुरू असलेले विकसन.',
      'work.wish.scope': 'प्रॉडक्ट फ्लो, इंटरफेस डिझाइन आणि सुरू असलेले फ्रंट-एंड विकसन.',
      'work.wish.full': 'प्रसंगावर आधारित सेलिब्रेशन वेबसाइट्ससाठी रूपराजने तयार केलेले प्लॅटफॉर्म. येथे आधी प्रसंग, नंतर नाते आणि शेवटी टेम्पलेट निवडता येते. Wishsite सध्या सक्रिय विकासात आहे.',
      'work.visitSite': 'लाइव्ह साइट पहा ↗',
      'work.visitPreview': 'Wishsite पहा ↗',
      'work.labelRole': 'कामाची व्याप्ती',
      'work.labelAddress': 'वेब पत्ता',
      'work.wish.occasionsLabel': 'प्रसंग',
      'work.wish.relLabel': 'नाती',
      'work.page.eyebrow': 'निवडक काम',
      'work.page.title': 'सुरुवातीपासून शेवटपर्यंत प्रामाणिकपणे तयार.',
      'work.page.lead': 'येथे प्रकाशित प्रत्येक प्रकल्प रूपराजने थेट डिझाइन आणि विकसित केला आहे — कोणतेही बनावट आकडे किंवा लोगो नाहीत.',
      'work.bottom.note': 'नवीन प्रकल्प पूर्ण होताच ते थेट येथे जोडले जातील.',
      'home.services.label': 'सेवा',
      'home.services.title': 'मी काय करतो',
      'home.services.lead': 'फोन आणि संगणकावर वेगाने उघडणाऱ्या वेबसाइट्स. काम सुरू करण्यापूर्वी प्रत्येक प्रकल्पाची स्पष्ट लेखी व्याप्ती ठरवली जाते.',
      'home.services.more': 'अधिक तपशील पहा →',
      'srv.page.eyebrow': 'सेवा',
      'srv.page.title': 'स्पष्ट आणि मोजक्या वेब सेवा.',
      'srv.page.lead': 'तुमच्या गरजेनुसार प्रत्येक प्रकल्पाचा प्रस्ताव वेगळा तयार केला जातो. प्रत्येक सेवेमध्ये काय समाविष्ट आहे ते खाली दिले आहे.',
      'srv.included': 'काय समाविष्ट आहे',
      'srv.needed': 'तुमच्याकडून काय लागेल',
      'srv.custom.title': 'कस्टम वेबसाइट्स',
      'srv.custom.short': 'व्यवसाय, स्टुडिओ आणि संस्थांसाठी सुरुवातीपासून शेवटपर्यंत डिझाइन आणि डेव्हलपमेंट.',
      'srv.landing.title': 'लँडिंग पेजेस',
      'srv.landing.short': 'एका स्पष्ट संदेशावर आणि एका पुढील कृतीवर आधारित एकपानी पृष्ठ.',
      'srv.ngo.title': 'संस्था आणि एनजीओ वेबसाइट्स',
      'srv.ngo.short': 'उपक्रम, कार्य आणि संपर्क माहिती सोप्या पद्धतीने मांडणाऱ्या विश्वासार्ह साइट्स.',
      'srv.portfolio.title': 'पोर्टफोलिओ साइट्स',
      'srv.portfolio.short': 'स्वतंत्र डिझायनर, संशोधक आणि लेखकांसाठी शांत, स्पष्ट सादरीकरण.',
      'srv.celebration.title': 'सेलिब्रेशन वेबसाइट्स',
      'srv.celebration.short': 'वाढदिवस, वर्धापनदिन आणि सणांसाठी Wishsite द्वारे तयार केलेल्या खास साइट्स.',
      'srv.refresh.title': 'वेबसाइट नूतनीकरण',
      'srv.refresh.short': 'अस्तित्वात असलेल्या साइटचा वेग, मांडणी आणि मोबाइलवरील वाचनीयता सुधारणे.',
      'srv.care.title': 'होस्टिंग आणि देखभाल',
      'srv.care.short': 'Cloudflare Pages सेटअप, डोमेन, रिडायरेक्ट आणि नियमित छोटे बदल.',
      'srv.cta.title': 'कामाची व्याप्ती किंवा वेळेबद्दल प्रश्न आहेत का?',
      'home.process.label': 'कार्यपद्धती',
      'home.process.title': 'मी कसा काम करतो',
      'home.process.lead': 'पाच सरळ टप्पे. तुमची वेबसाइट डिझाइन आणि तयार करणाऱ्या व्यक्तीशी थेट संवाद.',
      'proc.1.t': 'ऐकणे',
      'proc.1.d': 'तुमची उद्दिष्टे, वाचक आणि उपलब्ध माहितीपासून सुरुवात.',
      'proc.2.t': 'आकार देणे',
      'proc.2.d': 'कोड लिहिण्यापूर्वी पानांची रचना, रंगसंगती आणि अक्षररचना ठरवली जाते.',
      'proc.3.t': 'बांधणी',
      'proc.3.d': 'स्वच्छ HTML, CSS आणि हलके JavaScript — प्रथम मोबाइलसाठी तयार आणि सर्व स्क्रीनवर तपासलेले.',
      'proc.4.t': 'लाँच',
      'proc.4.d': 'डोमेन, रिडायरेक्ट, फॉर्म, मेटाडेटा आणि तपासणी पूर्ण करून साइट सुरू.',
      'proc.5.t': 'काळजी',
      'proc.5.d': 'गरज पडेल तेव्हा छोटे बदल, अद्ययावत माहिती आणि सातत्यपूर्ण देखभाल.',
      'proc.1.o': 'निष्पत्ती · स्पष्ट लेखी रूपरेषा',
      'proc.2.o': 'निष्पत्ती · रचना आणि डिझाइन दिशा',
      'proc.3.o': 'निष्पत्ती · वेगवान आणि प्रतिसादक्षम प्रिव्ह्यू',
      'proc.4.o': 'निष्पत्ती · लाइव्ह व तपासलेली वेबसाइट',
      'proc.5.o': 'निष्पत्ती · शांत दीर्घकालीन देखभाल',
      'manifesto.label': 'स्टुडिओ भूमिका',
      'manifesto.quote': 'अनेक वेबसाइट्स घाईत निघून जातात. मी अशा साइट्स बनवतो जिथे लोक थांबतात.',
      'manifesto.cta': 'मी असे का बनवतो →',
      'bento.flagship': 'मुख्य सेवा',
      'bento.focused': 'केंद्रित',
      'bento.purpose': 'उद्देश',
      'bento.editorial': 'संपादकीय',
      'home.note.label': 'स्टुडिओ नोंद',
      'home.note.quote': 'मी रूपराज स्टुडिओ प्रत्येक तपशीलाकडे लक्ष देऊन चालवतो. गरज असल्यास विश्वासू सहकाऱ्यांना सोबत घेतो.',
      'home.note.body': 'अनेक वेबसाइट्स एकाच साच्यातून बनवल्यामुळे सारख्या दिसतात. मी शांत, टिकाऊ आणि प्रत्येक स्क्रीनवर स्पष्ट वाचता येणाऱ्या वेबसाइट्स बनवतो.',
      'home.note.cta': 'स्टुडिओबद्दल वाचा →',
      'home.notes.label': 'नोंदींमधून',
      'home.notes.title': 'कामाबद्दलचे विचार',
      'home.testi.label': 'अनुभव',
      'home.testi.title': 'रूपराजसोबत काम केलेल्या व्यक्ती',
      'home.testi.lead': 'ज्यांनी काम पाहिले, सहकार्य केले आणि अनुभव शेअर केला त्यांच्या प्रतिक्रिया.',
      'home.careers.label': 'करिअर',
      'home.careers.title': 'इंटर्नशिप, अर्धवेळ आणि पूर्णवेळ संवादासाठी खुले.',
      'home.careers.body': 'आज एखादी विशिष्ट जागा रिक्त नसेल, तरी प्रत्येक संदेश काळजीपूर्वक वाचला जातो.',
      'home.careers.cta': 'तुमची माहिती पाठवा →',
      'role.intern': 'इंटर्नशिप',
      'role.part': 'अर्धवेळ',
      'role.full': 'पूर्णवेळ',
      'about.page.eyebrow': 'स्टुडिओबद्दल',
      'about.page.title': 'लहान ठेवलेला, टिकाऊ बनवलेला.',
      'about.page.lead': 'रूपराज हा नाशिक, महाराष्ट्र येथील एक स्वतंत्र वेब स्टुडिओ आहे. प्रत्येक प्रकल्प थेट तुमच्यासोबत ठरवून तयार केला जातो.',
      'faq.page.eyebrow': 'प्रश्नोत्तरे',
      'faq.page.title': 'संपर्क करण्यापूर्वी सरळ उत्तरे.',
      'faq.page.lead': 'कामाची पद्धत, वेळ, होस्टिंग, Wishsite, करिअर आणि नोंदणीबद्दल सामान्य प्रश्न.',
      'careers.page.eyebrow': 'करिअर',
      'careers.page.title': 'चांगले काम चांगल्या लोकांपासून सुरू होते. तुम्ही काय करता ते सांगा.',
      'careers.page.lead': 'सध्या रिक्त जागा नसली तरी प्रत्येक संदेश काळजीपूर्वक वाचला जातो आणि पुढील प्रकल्पांसाठी नोंद ठेवला जातो.',
      'contact.page.eyebrow': 'प्रकल्प सुरू करा',
      'contact.page.title': 'तुम्हाला काय तयार करायचे आहे ते सांगा.',
      'contact.page.lead': 'तुम्हाला काय तयार करायचे आहे ते सांगा. मी प्रश्न, अंदाजे वेळ आणि योग्य असल्यास प्रस्ताव पाठवेन.',
      'contact.emailLabel': 'ईमेल',
      'contact.officeLabel': 'कार्यालयाचा पत्ता',
      'contact.maps': 'Google Maps वर पहा ↗',
      'contact.note': 'प्रत्येक चर्चा स्पष्ट आणि लेखी राहावी म्हणून ईमेल हा एकमेव सार्वजनिक संपर्क मार्ग आहे. साधारणपणे २ कामाच्या दिवसांत उत्तर दिले जाते.',
      'notes.page.eyebrow': 'नोंदी',
      'notes.page.title': 'वेब तयार करण्याबद्दलचे विचार.',
      'notes.page.lead': 'रचना, वेग, अक्षररचना आणि एकत्र काम करण्याबद्दलचे अनुभव.',
      'cta.eyebrow': 'पुढील पाऊल',
      'cta.title': 'काही विचार मनात आहे का?',
      'footer.tagline': 'खास वेबसाइट्सची सुरुवातीपासून शेवटपर्यंत बांधणी करणारा स्वतंत्र वेब स्टुडिओ.',
      'footer.studio': 'स्टुडिओ',
      'footer.connect': 'स्रोत',
      'footer.office': 'कार्यालय',
      'footer.privacy': 'गोपनीयता',
      'footer.terms': 'अटी',
      'footer.nashikTime': 'भारत (IST)',
      'footer.udyam': 'MSME उद्यम नोंदणीकृत (सूक्ष्म उद्योग): UDYAM-MH-23-0456834',
      'footer.sec': 'SEC फॉर्म F दाखल',
      'footer.rights': 'सर्व हक्क राखीव.',
      'notes.enOnly': 'हा लेख सध्या इंग्रजीमध्ये उपलब्ध आहे.',
    },
    hi: {
      'common.skip': 'मुख्य सामग्री पर जाएं',
      'common.readNote': 'लेख पढ़ें →',
      'nav.home': 'होम',
      'nav.work': 'काम',
      'nav.services': 'सेवाएं',
      'nav.about': 'परिचय',
      'nav.notes': 'नोट्स',
      'nav.careers': 'करियर',
      'nav.faq': 'सवाल-जवाब',
      'nav.start': 'प्रोजेक्ट शुरू करें',
      'nav.menu': 'मेनू',
      'nav.language': 'भाषा',
      'nav.theme': 'दिखावट',
      'theme.light': 'लाइट',
      'theme.dark': 'डार्क',
      'badge.live': 'लाइव',
      'badge.inDev': 'विकास में है',
      'filter.all': 'सभी',
      'hero.eyebrow': 'स्वतंत्र वेब स्टूडियो · विश्वभर में',
      'hero.h1': 'ऐसी वेबसाइट्स जो एक जगह जैसी लगें।',
      'hero.sub': 'रूपराज एक स्वतंत्र वेब स्टूडियो है। संस्थानों, उत्सवों और यादगार व्यवसायों के लिए यहाँ कस्टम वेबसाइट्स बनाई जाती हैं।',
      'hero.ctaPrimary': 'प्रोजेक्ट शुरू करें',
      'hero.ctaSecondary': 'लाइव काम देखें',
      'hero.sealSub': 'कस्टम वेब स्टूडियो',
      'hero.mono.proj': 'प्रोजेक्ट',
      'hero.mono.reg': 'पंजीकृत',
      'hero.mono.global': 'विश्वभर में',
      'hero.meta.reg': 'MSME उद्यम पंजीकृत',
      'hero.meta.projects': 'स्टूडियो प्रोजेक्ट',
      'hero.meta.scope': 'भारत · विश्वभर में',
      'marquee.1': 'कस्टम वेबसाइट्स',
      'marquee.2': 'संस्थान और एनजीओ साइट्स',
      'marquee.3': 'लैंडिंग पेज',
      'marquee.4': 'पोर्टफोलियो साइट्स',
      'marquee.5': 'सेलिब्रेशन वेबसाइट्स',
      'marquee.6': 'वेबसाइट सुधार',
      'marquee.7': 'होस्टिंग और देखभाल',
      'home.work.label': 'चुनिंदा काम',
      'home.work.title': 'मैंने जो बनाया है',
      'home.work.lead': 'शुरू से अंत तक डिज़ाइन और तैयार किए गए असली प्रोजेक्ट। कोई बनावटी आंकड़े नहीं।',
      'home.work.all': 'सभी प्रोजेक्ट देखें →',
      'work.rolePrefix': 'मेरा काम:',
      'work.detailsLink': 'विवरण देखें',
      'work.prem.kicker': 'फाउंडेशन वेबसाइट · नाशिक',
      'work.prem.heroDesc': 'सामुदायिक कार्यक्रमों, ग्रामीण शिक्षा, महिला आजीविका और प्रेमांगण वृद्धाश्रम के लिए साफ़ और शांत वेबसाइट।',
      'work.prem.summary': 'नाशिक की एक सामाजिक संस्था के लिए लाइव वेबसाइट, जिसमें प्रेमांगण वृद्धाश्रम, ग्रामीण शिक्षा, स्वास्थ्य शिविर और महिला आजीविका कार्यक्रम साफ़ ढंग से प्रस्तुत हैं।',
      'work.prem.role': 'संरचना, डिज़ाइन, हर स्क्रीन के लिए निर्माण और लाइव लॉन्च।',
      'work.prem.full': 'नाशिक स्थित सामाजिक संस्था के लिए रूपराज द्वारा डिज़ाइन और विकसित लाइव वेबसाइट। इसमें प्रेमांगण वृद्धाश्रम, ग्रामीण शिक्षा सहयोग, स्वास्थ्य शिविर, महिला आजीविका और पर्यावरण संरक्षण की साफ़ जानकारी है।',
      'work.prem.scope': 'जानकारी की संरचना, डिज़ाइन, रिस्पॉन्सिव निर्माण और लाइव लॉन्च।',
      'work.wish.kicker': 'सेलिब्रेशन प्लेटफ़ॉर्म · प्रिव्यू',
      'work.wish.heroDesc': 'अपने ख़ास लोगों के साथ जश्न मनाने का नया तरीक़ा। पहले अवसर, फिर रिश्ता, फिर टेम्पलेट।',
      'work.wish.summary': 'अवसर-आधारित सेलिब्रेशन वेबसाइट्स का प्लेटफ़ॉर्म — पहले अवसर चुनें, फिर रिश्ता, और फिर टेम्पलेट। यह अभी सक्रिय विकास में है।',
      'work.wish.role': 'विचार, अवसर-आधारित प्रवाह, डिज़ाइन और चल रहा निर्माण।',
      'work.wish.scope': 'प्रोडक्ट फ्लो, इंटरफेस डिज़ाइन और चल रहा फ्रंट-एंड निर्माण।',
      'work.wish.full': 'अवसर-आधारित सेलिब्रेशन वेबसाइट्स के लिए रूपराज द्वारा निर्मित प्लेटफ़ॉर्म। यहाँ पहले अवसर, फिर रिश्ता और अंत में टेम्पलेट चुना जाता है। Wishsite अभी विकास में है।',
      'work.visitSite': 'लाइव साइट देखें ↗',
      'work.visitPreview': 'Wishsite देखें ↗',
      'work.labelRole': 'कार्य क्षेत्र',
      'work.labelAddress': 'वेब पता',
      'work.wish.occasionsLabel': 'अवसर',
      'work.wish.relLabel': 'रिश्ते',
      'work.page.eyebrow': 'चुनिंदा काम',
      'work.page.title': 'शुरू से अंत तक, ईमानदारी से बनाया गया।',
      'work.page.lead': 'यहाँ प्रकाशित हर प्रोजेक्ट रूपराज द्वारा सीधे डिज़ाइन और विकसित है — कोई बनावटी आंकड़े या लोगो नहीं।',
      'work.bottom.note': 'नए प्रोजेक्ट लॉन्च होते ही सीधे यहाँ जोड़े जाएंगे।',
      'home.services.label': 'सेवाएं',
      'home.services.title': 'मैं क्या करता हूँ',
      'home.services.lead': 'फ़ोन और डेस्कटॉप पर तेज़ी से खुलने वाली साफ़ वेबसाइट्स। काम शुरू होने से पहले लिखित रूपरेखा तय की जाती है।',
      'home.services.more': 'पूरी जानकारी देखें →',
      'srv.page.eyebrow': 'सेवाएं',
      'srv.page.title': 'साफ़ और केंद्रित वेब सेवाएं।',
      'srv.page.lead': 'हर प्रोजेक्ट का प्रस्ताव आपके विवरण को पढ़ने के बाद अलग से तैयार किया जाता है।',
      'srv.included': 'क्या शामिल है',
      'srv.needed': 'आपसे क्या चाहिए',
      'srv.custom.title': 'कस्टम वेबसाइट्स',
      'srv.custom.short': 'व्यवसायों, स्टूडियो और संस्थानों के लिए शुरू से अंत तक डिज़ाइन और निर्माण।',
      'srv.landing.title': 'लैंडिंग पेज',
      'srv.landing.short': 'एक स्पष्ट संदेश और एक अगले कदम पर केंद्रित एक-पृष्ठ वेबसाइट।',
      'srv.ngo.title': 'संस्थान और एनजीओ वेबसाइट्स',
      'srv.ngo.short': 'कार्यक्रमों और संपर्क जानकारी को साफ़ ढंग से दिखाने वाली विश्वसनीय साइट्स।',
      'srv.portfolio.title': 'पोर्टफोलियो साइट्स',
      'srv.portfolio.short': 'स्वतंत्र डिज़ाइनरों, शोधकर्ताओं और लेखकों के लिए शांत प्रस्तुति।',
      'srv.celebration.title': 'सेलिब्रेशन वेबसाइट्स',
      'srv.celebration.short': 'जन्मदिन, सालगिरह और त्योहारों के लिए Wishsite पर आधारित ख़ास वेबसाइट्स।',
      'srv.refresh.title': 'वेबसाइट सुधार',
      'srv.refresh.short': 'पुरानी वेबसाइट की गति, लेआउट और मोबाइल पठनीयता को बेहतर बनाना।',
      'srv.care.title': 'होस्टिंग और देखभाल',
      'srv.care.short': 'Cloudflare Pages सेटअप, डोमेन, रीडायरेक्ट और छोटे नियमित अपडेट।',
      'srv.cta.title': 'स्कोप या समय को लेकर कोई सवाल है?',
      'home.process.label': 'प्रक्रिया',
      'home.process.title': 'मैं कैसे काम करता हूँ',
      'home.process.lead': 'पाँच सीधे कदम। आपकी वेबसाइट डिज़ाइन और बनाने वाले व्यक्ति से सीधा संवाद।',
      'proc.1.t': 'सुनना',
      'proc.1.d': 'आपके लक्ष्य, पाठकों और उपलब्ध सामग्री से सीधी शुरुआत।',
      'proc.2.t': 'आकार देना',
      'proc.2.d': 'कोड लिखने से पहले पन्नों की संरचना, रंग और टाइपोग्राफ़ी तय की जाती है।',
      'proc.3.t': 'निर्माण',
      'proc.3.d': 'साफ़ HTML, CSS और हल्का JavaScript — पहले मोबाइल के लिए और सभी स्क्रीन पर जाँचा हुआ।',
      'proc.4.t': 'लॉन्च',
      'proc.4.d': 'डोमेन, रीडायरेक्ट, फ़ॉर्म, मेटाडेटा और जाँच पूरी करके साइट लाइव।',
      'proc.5.t': 'देखभाल',
      'proc.5.d': 'जब भी ज़रूरत हो, छोटे बदलाव और निरंतर देखभाल।',
      'proc.1.o': 'परिणाम · साफ़ लिखित विवरण',
      'proc.2.o': 'परिणाम · संरचना और डिज़ाइन दिशा',
      'proc.3.o': 'परिणाम · तेज़ और रिस्पॉन्सिव प्रिव्यू',
      'proc.4.o': 'परिणाम · लाइव व जाँची हुई वेबसाइट',
      'proc.5.o': 'परिणाम · शांत दीर्घकालीन देखभाल',
      'manifesto.label': 'स्टूडियो सोच',
      'manifesto.quote': 'अधिकांश वेबसाइट्स जल्दी निकल जाती हैं। मैं ऐसी बनाता हूँ जहाँ लोग ठहरते हैं।',
      'manifesto.cta': 'मैं ऐसा क्यों बनाता हूँ →',
      'bento.flagship': 'मुख्य सेवा',
      'bento.focused': 'केंद्रित',
      'bento.purpose': 'उद्देश्य',
      'bento.editorial': 'संपादकीय',
      'home.note.label': 'स्टूडियो नोट',
      'home.note.quote': 'मैं रूपराज स्टूडियो हर बारीकी पर ध्यान देकर चलाता हूँ। ज़रूरत पड़ने पर भरोसेमंद सहयोगियों के साथ काम करता हूँ।',
      'home.note.body': 'अधिकांश वेबसाइट्स एक ही साँचे से बनने के कारण एक जैसी दिखती हैं। मैं शांत, टिकाऊ और हर स्क्रीन पर साफ़ दिखने वाली साइट्स बनाता हूँ।',
      'home.note.cta': 'स्टूडियो के बारे में पढ़ें →',
      'home.notes.label': 'नोट्स से',
      'home.notes.title': 'काम पर विचार',
      'home.testi.label': 'अनुभव',
      'home.testi.title': 'रूपराज के साथ काम करने वाले लोग',
      'home.testi.lead': 'जिन्होंने काम देखा, सहयोग किया और अपने अनुभव साझा किए उनकी राय।',
      'home.careers.label': 'करियर',
      'home.careers.title': 'इंटर्नशिप, पार्ट-टाइम और फुल-टाइम बातचीत के लिए खुले।',
      'home.careers.body': 'आज कोई पद खुला न भी हो, फिर भी हर संदेश ध्यान से पढ़ा जाता है।',
      'home.careers.cta': 'अपना विवरण भेजें →',
      'role.intern': 'इंटर्नशिप',
      'role.part': 'पार्ट-टाइम',
      'role.full': 'फुल-टाइम',
      'about.page.eyebrow': 'परिचय',
      'about.page.title': 'छोटा रखा गया, टिकाऊ बनाया गया।',
      'about.page.lead': 'रूपराज नाशिक, महाराष्ट्र में एक स्वतंत्र वेब स्टूडियो है। हर प्रोजेक्ट सीधे आपके साथ मिलकर तैयार किया जाता है।',
      'faq.page.eyebrow': 'सवाल-जवाब',
      'faq.page.title': 'लिखने से पहले सीधे जवाब।',
      'faq.page.lead': 'काम के तरीके, समय, होस्टिंग, Wishsite, करियर और पंजीकरण से जुड़े सामान्य सवाल।',
      'careers.page.eyebrow': 'करियर',
      'careers.page.title': 'अच्छा काम अच्छे लोगों से शुरू होता है। बताएं आप क्या करते हैं।',
      'careers.page.lead': 'भले ही आज कोई खुली भूमिका न हो, पर हर संदेश ध्यान से पढ़ा और भविष्य के लिए सहेजा जाता है।',
      'contact.page.eyebrow': 'प्रोजेक्ट शुरू करें',
      'contact.page.title': 'बताएं आप क्या बनाना चाहते हैं।',
      'contact.page.lead': 'बताएं आप क्या बनाना चाहते हैं। मैं सवाल, अनुमानित समय और उपयुक्त होने पर प्रस्ताव के साथ जवाब दूँगा।',
      'contact.emailLabel': 'ईमेल',
      'contact.officeLabel': 'कार्यालय का पता',
      'contact.maps': 'Google Maps पर खोलें ↗',
      'contact.note': 'हर विवरण लिखित और स्पष्ट रहे इसलिए ईमेल ही एकमात्र सार्वजनिक संपर्क माध्यम है। सामान्यतः 2 कार्य दिवसों में उत्तर दिया जाता है।',
      'notes.page.eyebrow': 'नोट्स',
      'notes.page.title': 'शांत वेब निर्माण पर नोट्स।',
      'notes.page.lead': 'संरचना, गति, अक्षर-योजना और साथ काम करने के अनुभव।',
      'cta.eyebrow': 'अगला कदम',
      'cta.title': 'क्या मन में कोई विचार है?',
      'footer.tagline': 'कस्टम वेबसाइट्स का शुरू से अंत तक निर्माण करने वाला स्वतंत्र वेब स्टूडियो।',
      'footer.studio': 'स्टूडियो',
      'footer.connect': 'संसाधन',
      'footer.office': 'कार्यालय',
      'footer.privacy': 'गोपनीयता',
      'footer.terms': 'शर्तें',
      'footer.nashikTime': 'भारत (IST)',
      'footer.udyam': 'MSME उद्यम पंजीकृत (सूक्ष्म उद्यम): UDYAM-MH-23-0456834',
      'footer.sec': 'SEC फ़ॉर्म F दाख़िल',
      'footer.rights': 'सर्वाधिकार सुरक्षित।',
      'notes.enOnly': 'यह लेख वर्तमान में अंग्रेज़ी में उपलब्ध है।',
    },
  };

  const enSnapshot = new Map();

  function loadDevanagariFont() {
    if (document.getElementById('font-deva-link')) return;
    const link = document.createElement('link');
    link.id = 'font-deva-link';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600&display=swap';
    document.head.appendChild(link);
  }

  function snapshotEnglish() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      if (!enSnapshot.has(el)) {
        enSnapshot.set(el, el.innerHTML);
      }
    });
  }

  function applyLang(lang) {
    const safeLang = SUPPORTED.includes(lang) ? lang : 'en';
    const meta = LANG_META[safeLang];
    document.documentElement.setAttribute('lang', meta.htmlLang);

    if (safeLang !== 'en') {
      loadDevanagariFont();
    }

    const dict = DICTS[safeLang] || {};
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (safeLang === 'en') {
        if (enSnapshot.has(el)) el.innerHTML = enSnapshot.get(el);
      } else if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    // Update English-only article banner
    document.querySelectorAll('[data-en-only-note]').forEach((banner) => {
      if (safeLang === 'en') {
        banner.hidden = true;
        banner.textContent = '';
      } else {
        banner.textContent = dict['notes.enOnly'] || '';
        banner.hidden = false;
      }
    });

    // Update header trigger code & listbox state
    const currentLabel = document.querySelector('[data-lang-current]');
    if (currentLabel) currentLabel.textContent = meta.code;

    document.querySelectorAll('[data-lang-option]').forEach((opt) => {
      opt.setAttribute('aria-selected', String(opt.getAttribute('data-lang-option') === safeLang));
    });

    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang-btn') === safeLang));
    });

    try {
      localStorage.setItem(STORAGE_KEY, safeLang);
    } catch (_) {
      /* Ignore storage restriction */
    }
  }

  function initSwitcher() {
    snapshotEnglish();

    const trigger = document.querySelector('[data-lang-trigger]');
    const menu = document.querySelector('[data-lang-menu]');
    const options = Array.from(document.querySelectorAll('[data-lang-option]'));
    const mobileBtns = Array.from(document.querySelectorAll('[data-lang-btn]'));

    function closeMenu(returnFocus) {
      if (!menu || !trigger) return;
      menu.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      if (returnFocus) trigger.focus();
    }

    function openMenu() {
      if (!menu || !trigger) return;
      menu.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      const selected = menu.querySelector('[aria-selected="true"]') || options[0];
      if (selected) selected.focus();
    }

    if (trigger && menu) {
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        if (menu.hidden) openMenu();
        else closeMenu(false);
      });

      options.forEach((opt, idx) => {
        opt.addEventListener('click', () => {
          applyLang(opt.getAttribute('data-lang-option'));
          closeMenu(true);
        });
        opt.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            closeMenu(true);
          } else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            applyLang(opt.getAttribute('data-lang-option'));
            closeMenu(true);
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            options[(idx + 1) % options.length].focus();
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            options[(idx - 1 + options.length) % options.length].focus();
          }
        });
      });

      document.addEventListener('click', (e) => {
        if (!menu.hidden && !e.target.closest('[data-lang-switcher]')) {
          closeMenu(false);
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !menu.hidden) {
          closeMenu(true);
        }
      });
    }

    mobileBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyLang(btn.getAttribute('data-lang-btn'));
      });
    });

    // Restore saved preference (no cookies)
    let initial = 'en';
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (SUPPORTED.includes(saved)) initial = saved;
    } catch (_) {
      initial = 'en';
    }
    if (initial !== 'en') {
      applyLang(initial);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSwitcher);
  } else {
    initSwitcher();
  }
})();
