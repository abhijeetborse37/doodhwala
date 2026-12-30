export type Locale = "en" | "hi" | "mr";

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  hi: "हिन्दी",
  mr: "मराठी",
};

export interface Dictionary {
  app: {
    name: string;
    tagline: string;
  };
  nav: {
    today: string;
    customers: string;
    bills: string;
    settings: string;
  };
  common: {
    save: string;
    saving: string;
    saved: string;
    cancel: string;
    edit: string;
    cow: string;
    buffalo: string;
    both: string;
    morning: string;
    evening: string;
    litersUnit: string;
    perLiter: string;
    showing: string;
    of: string;
    page: string;
    prev: string;
    next: string;
    perPage: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    signupTitle: string;
    signupSubtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    nameLabel: string;
    namePlaceholder: string;
    businessNameLabel: string;
    businessNamePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    signInButton: string;
    signingIn: string;
    signUpButton: string;
    creatingAccount: string;
    noAccount: string;
    createAccountLink: string;
    haveAccount: string;
    signInLink: string;
    signOutButton: string;
  };
  pages: {
    today: {
      title: string;
      subtitle: string;
      morningShift: string;
      eveningShift: string;
      todayBadge: string;
      yesterdayBadge: string;
      totalLitersLabel: string;
      doneCountLabel: string;
      markAllRemaining: string;
      markingAll: string;
      pendingStatus: string;
      deliveredStatus: string;
      absentStatus: string;
      extraStatus: string;
      deliveredAction: string;
      absentAction: string;
      emptyTitle: string;
      emptyBody: string;
      addCustomersCta: string;
      editQtyTitle: string;
      customQtyLabel: string;
      defaultChip: string;
      saveQtyButton: string;
      estimatedAmountLabel: string;
      searchPlaceholder: string;
      noSearchResultsTitle: string;
      noSearchResultsBody: string;
      clearSearch: string;
    };
    customers: {
      title: string;
      subtitle: string;
      searchPlaceholder: string;
      filterAll: string;
      filterMorning: string;
      filterEvening: string;
      filterInactive: string;
      addCustomer: string;
      editCustomer: string;
      nameLabel: string;
      namePlaceholder: string;
      phoneLabel: string;
      phonePlaceholder: string;
      addressLabel: string;
      addressPlaceholder: string;
      milkTypeLabel: string;
      defaultQtyLabel: string;
      shiftLabel: string;
      customRateLabel: string;
      customRatePlaceholderPrefix: string;
      openingBalanceLabel: string;
      deactivateAction: string;
      reactivateAction: string;
      moveUp: string;
      moveDown: string;
      emptyTitle: string;
      emptyBody: string;
      inactiveBadge: string;
      udhaarLabel: string;
      defaultRateTag: string;
      customRateTag: string;
    };
    bills: {
      title: string;
      subtitle: string;
      totalBilledLabel: string;
      totalCollectedLabel: string;
      totalPendingLabel: string;
      searchPlaceholder: string;
      filterAll: string;
      filterPending: string;
      filterSettled: string;
      currentMonthLabel: string;
      prevPendingLabel: string;
      paidLabel: string;
      netPayableLabel: string;
      whatsappBillAction: string;
      recordPaymentAction: string;
      emptyTitle: string;
      emptyBody: string;
      paymentDrawerTitle: string;
      fullAmountChip: string;
      amountLabel: string;
      paymentModeLabel: string;
      cashMode: string;
      upiMode: string;
      paymentDateLabel: string;
      notesLabel: string;
      notesPlaceholder: string;
      savePaymentButton: string;
      paymentSavedToast: string;
      backToBills: string;
      statementTitle: string;
      printPdfAction: string;
      deliveriesSectionTitle: string;
      paymentsSectionTitle: string;
      noDeliveriesMonth: string;
      noPaymentsMonth: string;
      deletePaymentConfirm: string;
      paymentDeletedToast: string;
    };
    settings: {
      title: string;
      subtitle: string;
      profileCardTitle: string;
      ratesCardTitle: string;
      languageCardTitle: string;
      languageHelper: string;
      cowRateLabel: string;
      buffaloRateLabel: string;
      upiLabel: string;
      upiPlaceholder: string;
      upiHelper: string;
      saveSettingsButton: string;
      settingsSavedToast: string;
      notConfigured: string;
    };
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  en: {
    app: {
      name: "Doodhwala",
      tagline: "Daily Milk Ledger & Udhaar",
    },
    nav: {
      today: "Today",
      customers: "Customers",
      bills: "Bills",
      settings: "Settings",
    },
    common: {
      save: "Save",
      saving: "Saving...",
      saved: "Saved",
      cancel: "Cancel",
      edit: "Edit",
      cow: "Cow",
      buffalo: "Buffalo",
      both: "Both",
      morning: "Morning",
      evening: "Evening",
      litersUnit: "L",
      perLiter: "/L",
      showing: "Showing",
      of: "of",
      page: "Page",
      prev: "Prev",
      next: "Next",
      perPage: "/ page",
    },
    auth: {
      loginTitle: "Welcome Back",
      loginSubtitle: "Sign in to open your 5:30 AM delivery register",
      signupTitle: "Create Dairy Account",
      signupSubtitle: "Start tracking daily milk deliveries and udhaar",
      emailLabel: "Email Address",
      emailPlaceholder: "ramesh@doodhwala.in",
      passwordLabel: "Password",
      passwordPlaceholder: "Minimum 8 characters",
      nameLabel: "Your Full Name",
      namePlaceholder: "Ramesh Yadav",
      businessNameLabel: "Dairy / Business Name",
      businessNamePlaceholder: "Yadav Dairy Farm",
      phoneLabel: "10-Digit Mobile Number",
      phonePlaceholder: "9876543210",
      signInButton: "Sign In",
      signingIn: "Signing in...",
      signUpButton: "Create Account",
      creatingAccount: "Creating account...",
      noAccount: "New to Doodhwala?",
      createAccountLink: "Create account",
      haveAccount: "Already have an account?",
      signInLink: "Sign in",
      signOutButton: "Sign Out",
    },
    pages: {
      today: {
        title: "Daily Deliveries",
        subtitle: "1-tap morning & evening route register",
        morningShift: "Morning",
        eveningShift: "Evening",
        todayBadge: "Today",
        yesterdayBadge: "Yesterday",
        totalLitersLabel: "Liters Delivered",
        doneCountLabel: "Done",
        markAllRemaining: "Mark All Remaining Delivered",
        markingAll: "Marking remaining...",
        pendingStatus: "Pending",
        deliveredStatus: "Delivered",
        absentStatus: "Absent",
        extraStatus: "Adjusted",
        deliveredAction: "Delivered",
        absentAction: "Absent",
        emptyTitle: "No customers in this shift",
        emptyBody:
          "Add active customers for this shift to start marking 1-tap deliveries.",
        addCustomersCta: "Go to Customers",
        editQtyTitle: "Edit Today's Quantity",
        customQtyLabel: "Quantity (Litres)",
        defaultChip: "Default",
        saveQtyButton: "Update Quantity",
        estimatedAmountLabel: "Amount",
        searchPlaceholder: "Search customer by name, phone or lane...",
        noSearchResultsTitle: "No matching customers",
        noSearchResultsBody: "Try another name, phone number, or clear your search.",
        clearSearch: "Clear Search",
      },
      customers: {
        title: "Customers",
        subtitle: "Manage households, routes & custom rates",
        searchPlaceholder: "Search by name or phone...",
        filterAll: "All",
        filterMorning: "Morning",
        filterEvening: "Evening",
        filterInactive: "Inactive",
        addCustomer: "Add Customer",
        editCustomer: "Edit Customer",
        nameLabel: "Customer Name",
        namePlaceholder: "Suresh Sharma",
        phoneLabel: "10-Digit Mobile Number",
        phonePlaceholder: "9876543210",
        addressLabel: "Address / Lane",
        addressPlaceholder: "Flat 302, Sai Residency, Lane 4",
        milkTypeLabel: "Milk Type",
        defaultQtyLabel: "Default Daily Quantity (L)",
        shiftLabel: "Delivery Shift",
        customRateLabel: "Custom Rate (Optional, ₹/L)",
        customRatePlaceholderPrefix: "Uses default rate",
        openingBalanceLabel: "Opening Balance / Previous Udhaar (₹)",
        deactivateAction: "Mark Inactive",
        reactivateAction: "Reactivate",
        moveUp: "Move up in route",
        moveDown: "Move down in route",
        emptyTitle: "No matching customers",
        emptyBody:
          "Tap + Add Customer below to add your first household on the route.",
        inactiveBadge: "Inactive",
        udhaarLabel: "Opening Udhaar",
        defaultRateTag: "Default",
        customRateTag: "Custom",
      },
      bills: {
        title: "Monthly Bills",
        subtitle: "1-tap WhatsApp bills & udhaar collection",
        totalBilledLabel: "Billed",
        totalCollectedLabel: "Collected",
        totalPendingLabel: "Pending",
        searchPlaceholder: "Search customer name or phone...",
        filterAll: "All",
        filterPending: "Pending > 0",
        filterSettled: "Settled",
        currentMonthLabel: "This Month",
        prevPendingLabel: "Prev Pending",
        paidLabel: "Paid",
        netPayableLabel: "Net Payable",
        whatsappBillAction: "WhatsApp Bill",
        recordPaymentAction: "Record Payment",
        emptyTitle: "No matching bills",
        emptyBody:
          "Add customers and record daily deliveries to generate monthly bills.",
        paymentDrawerTitle: "Record Payment",
        fullAmountChip: "Full Amount",
        amountLabel: "Amount Received (₹)",
        paymentModeLabel: "Payment Mode",
        cashMode: "Cash",
        upiMode: "UPI",
        paymentDateLabel: "Payment Date",
        notesLabel: "Notes (Optional)",
        notesPlaceholder: "e.g. GPay from Rahul",
        savePaymentButton: "Save Payment",
        paymentSavedToast: "Payment recorded!",
        backToBills: "All Bills",
        statementTitle: "Monthly Statement",
        printPdfAction: "Print / Save PDF",
        deliveriesSectionTitle: "Daily Deliveries",
        paymentsSectionTitle: "Payments Received",
        noDeliveriesMonth: "No deliveries recorded for this month.",
        noPaymentsMonth: "No payments recorded for this month.",
        deletePaymentConfirm: "Delete?",
        paymentDeletedToast: "Payment deleted.",
      },
      settings: {
        title: "Dairy Settings",
        subtitle: "Rates, UPI payment ID & app language",
        profileCardTitle: "Dairy & Contact Details",
        ratesCardTitle: "Default Milk Rates (₹ / Litre)",
        languageCardTitle: "App Language",
        languageHelper: "Switch labels between English, Hindi, and Marathi.",
        cowRateLabel: "Cow Milk Rate (₹/L)",
        buffaloRateLabel: "Buffalo Milk Rate (₹/L)",
        upiLabel: "UPI ID",
        upiPlaceholder: "yadavdairy@okaxis",
        upiHelper: "Used later on monthly WhatsApp bills for instant UPI pay.",
        saveSettingsButton: "Save Settings",
        settingsSavedToast: "Settings saved!",
        notConfigured: "Not set yet",
      },
    },
  },
  hi: {
    app: {
      name: "दूधवाला",
      tagline: "दैनिक दूध और उधार खाता",
    },
    nav: {
      today: "आज",
      customers: "ग्राहक",
      bills: "बिल",
      settings: "सेटिंग्स",
    },
    common: {
      save: "सेव करें",
      saving: "सेव हो रहा है...",
      saved: "सेव हो गया",
      cancel: "रद्द करें",
      edit: "बदलें",
      cow: "गाय",
      buffalo: "भैंस",
      both: "दोनों",
      morning: "सुबह",
      evening: "शाम",
      litersUnit: "ली",
      perLiter: "/ली",
      showing: "दिखा रहे हैं",
      of: "में से",
      page: "पेज",
      prev: "पिछला",
      next: "अगला",
      perPage: "/ पेज",
    },
    auth: {
      loginTitle: "वापसी पर स्वागत है",
      loginSubtitle: "सुबह 5:30 की डिलीवरी रजिस्टर खोलने के लिए लॉगिन करें",
      signupTitle: "डेयरी खाता बनाएं",
      signupSubtitle: "दैनिक दूध डिलीवरी और उधार का हिसाब शुरू करें",
      emailLabel: "ईमेल पता",
      emailPlaceholder: "ramesh@doodhwala.in",
      passwordLabel: "पासवर्ड",
      passwordPlaceholder: "कम से कम 8 अक्षर",
      nameLabel: "आपका पूरा नाम",
      namePlaceholder: "रमेश यादव",
      businessNameLabel: "डेयरी / व्यवसाय का नाम",
      businessNamePlaceholder: "यादव डेयरी फार्म",
      phoneLabel: "10 अंकों का मोबाइल नंबर",
      phonePlaceholder: "9876543210",
      signInButton: "लॉगिन करें",
      signingIn: "लॉगिन हो रहा है...",
      signUpButton: "खाता बनाएं",
      creatingAccount: "खाता बन रहा है...",
      noAccount: "दूधवाला पर नए हैं?",
      createAccountLink: "नया खाता बनाएं",
      haveAccount: "पहले से खाता है?",
      signInLink: "लॉगिन करें",
      signOutButton: "लॉग आउट",
    },
    pages: {
      today: {
        title: "दैनिक डिलीवरी",
        subtitle: "सुबह और शाम की 1-टैप डिलीवरी सूची",
        morningShift: "सुबह",
        eveningShift: "शाम",
        todayBadge: "आज",
        yesterdayBadge: "कल",
        totalLitersLabel: "कुल दूध डिलीवरी",
        doneCountLabel: "पूरा",
        markAllRemaining: "बाकी सभी को डिलीवर मार्क करें",
        markingAll: "सेव हो रहा है...",
        pendingStatus: "बाकी",
        deliveredStatus: "डिलीवर",
        absentStatus: "बंद / अनुपस्थित",
        extraStatus: "बदला हुआ",
        deliveredAction: "डिलीवर",
        absentAction: "बंद",
        emptyTitle: "इस शिफ्ट में कोई ग्राहक नहीं",
        emptyBody:
          "1-टैप डिलीवरी शुरू करने के लिए इस शिफ्ट में सक्रिय ग्राहक जोड़ें।",
        addCustomersCta: "ग्राहक जोड़ें",
        editQtyTitle: "आज की मात्रा बदलें",
        customQtyLabel: "मात्रा (लीटर)",
        defaultChip: "डिफ़ॉल्ट",
        saveQtyButton: "मात्रा अपडेट करें",
        estimatedAmountLabel: "राशि",
        searchPlaceholder: "नाम, फोन या पते से ग्राहक खोजें...",
        noSearchResultsTitle: "कोई ग्राहक नहीं मिला",
        noSearchResultsBody: "दूसरा नाम या नंबर खोजें, या खोज साफ़ करें।",
        clearSearch: "खोज साफ़ करें",
      },
      customers: {
        title: "ग्राहक",
        subtitle: "ग्राहक, रूट क्रम और विशेष दरें",
        searchPlaceholder: "नाम या मोबाइल से खोजें...",
        filterAll: "सभी",
        filterMorning: "सुबह",
        filterEvening: "शाम",
        filterInactive: "निष्क्रिय",
        addCustomer: "नया ग्राहक",
        editCustomer: "ग्राहक बदलें",
        nameLabel: "ग्राहक का नाम",
        namePlaceholder: "सुरेश शर्मा",
        phoneLabel: "10 अंकों का मोबाइल नंबर",
        phonePlaceholder: "9876543210",
        addressLabel: "पता / गली",
        addressPlaceholder: "फ्लैट 302, साईं रेजीडेंसी",
        milkTypeLabel: "दूध का प्रकार",
        defaultQtyLabel: "रोज़ की मात्रा (लीटर)",
        shiftLabel: "डिलीवरी शिफ्ट",
        customRateLabel: "विशेष दर (वैकल्पिक, ₹/ली)",
        customRatePlaceholderPrefix: "डिफ़ॉल्ट दर लागू",
        openingBalanceLabel: "पिछला उधार / बकाया (₹)",
        deactivateAction: "निष्क्रिय करें",
        reactivateAction: "सक्रिय करें",
        moveUp: "रूट में ऊपर ले जाएं",
        moveDown: "रूट में नीचे ले जाएं",
        emptyTitle: "कोई ग्राहक नहीं मिला",
        emptyBody: "अपना पहला ग्राहक जोड़ने के लिए नीचे + नया ग्राहक दबाएं।",
        inactiveBadge: "निष्क्रिय",
        udhaarLabel: "पिछला उधार",
        defaultRateTag: "डिफ़ॉल्ट",
        customRateTag: "विशेष",
      },
      bills: {
        title: "मासिक बिल",
        subtitle: "1-टैप व्हाट्सएप बिल और उधार वसूली",
        totalBilledLabel: "कुल बिल",
        totalCollectedLabel: "जमा",
        totalPendingLabel: "बकाया",
        searchPlaceholder: "ग्राहक का नाम या फोन खोजें...",
        filterAll: "सभी",
        filterPending: "बकाया > 0",
        filterSettled: "चुकाया",
        currentMonthLabel: "इस महीने",
        prevPendingLabel: "पिछला बकाया",
        paidLabel: "जमा",
        netPayableLabel: "कुल देय",
        whatsappBillAction: "व्हाट्सएप बिल",
        recordPaymentAction: "भुगतान दर्ज करें",
        emptyTitle: "कोई बिल नहीं मिला",
        emptyBody:
          "मासिक बिल बनाने के लिए ग्राहक जोड़ें और दैनिक डिलीवरी दर्ज करें।",
        paymentDrawerTitle: "भुगतान दर्ज करें",
        fullAmountChip: "पूरी राशि",
        amountLabel: "प्राप्त राशि (₹)",
        paymentModeLabel: "भुगतान का तरीका",
        cashMode: "नकद (Cash)",
        upiMode: "UPI",
        paymentDateLabel: "भुगतान तारीख",
        notesLabel: "नोट्स (वैकल्पिक)",
        notesPlaceholder: "जैसे: GPay से प्राप्त",
        savePaymentButton: "भुगतान सेव करें",
        paymentSavedToast: "भुगतान दर्ज हो गया!",
        backToBills: "सभी बिल",
        statementTitle: "मासिक विवरण",
        printPdfAction: "प्रिंट / PDF सेव",
        deliveriesSectionTitle: "दैनिक डिलीवरी",
        paymentsSectionTitle: "प्राप्त भुगतान",
        noDeliveriesMonth: "इस महीने कोई डिलीवरी दर्ज नहीं है।",
        noPaymentsMonth: "इस महीने कोई भुगतान दर्ज नहीं है।",
        deletePaymentConfirm: "हटाएं?",
        paymentDeletedToast: "भुगतान हटाया गया।",
      },
      settings: {
        title: "डेयरी सेटिंग्स",
        subtitle: "दूध की दरें, UPI आईडी और भाषा",
        profileCardTitle: "डेयरी और संपर्क विवरण",
        ratesCardTitle: "डिफ़ॉल्ट दूध दर (₹ / लीटर)",
        languageCardTitle: "ऐप की भाषा",
        languageHelper: "English, हिन्दी और मराठी के बीच भाषा चुनें।",
        cowRateLabel: "गाय का दूध (₹/ली)",
        buffaloRateLabel: "भैंस का दूध (₹/ली)",
        upiLabel: "UPI आईडी",
        upiPlaceholder: "yadavdairy@okaxis",
        upiHelper: "मासिक व्हाट्सएप बिल में तुरंत UPI भुगतान के लिए उपयोग होगा।",
        saveSettingsButton: "सेटिंग्स सेव करें",
        settingsSavedToast: "सेटिंग्स सेव हो गईं!",
        notConfigured: "अभी सेट नहीं",
      },
    },
  },
  mr: {
    app: {
      name: "दूधवाला",
      tagline: "दैनिक दूध व उधार खाते",
    },
    nav: {
      today: "आज",
      customers: "ग्राहक",
      bills: "बिले",
      settings: "सेटिंग्ज",
    },
    common: {
      save: "जतन करा",
      saving: "जतन होत आहे...",
      saved: "जतन झाले",
      cancel: "रद्द करा",
      edit: "बदला",
      cow: "गाय",
      buffalo: "म्हैस",
      both: "दोन्ही",
      morning: "सकाळ",
      evening: "संध्याकाळ",
      litersUnit: "लि",
      perLiter: "/लि",
      showing: "दाखवत आहे",
      of: "पैकी",
      page: "पान",
      prev: "मागील",
      next: "पुढील",
      perPage: "/ पान",
    },
    auth: {
      loginTitle: "पुन्हा स्वागत आहे",
      loginSubtitle: "सकाळी 5:30 ची डिलिव्हरी नोंदवही उघडण्यासाठी लॉगिन करा",
      signupTitle: "डेअरी खाते तयार करा",
      signupSubtitle: "दैनिक दूध वितरण आणि उधारीचा हिशोब सुरू करा",
      emailLabel: "ईमेल पत्ता",
      emailPlaceholder: "ramesh@doodhwala.in",
      passwordLabel: "पासवर्ड",
      passwordPlaceholder: "किमान 8 अक्षरे",
      nameLabel: "तुमचे पूर्ण नाव",
      namePlaceholder: "रमेश यादव",
      businessNameLabel: "डेअरी / व्यवसायाचे नाव",
      businessNamePlaceholder: "यादव डेअरी फार्म",
      phoneLabel: "10 अंकी मोबाईल नंबर",
      phonePlaceholder: "9876543210",
      signInButton: "लॉगिन करा",
      signingIn: "लॉगिन होत आहे...",
      signUpButton: "खाते तयार करा",
      creatingAccount: "खाते तयार होत आहे...",
      noAccount: "दूधवालावर नवीन आहात?",
      createAccountLink: "नवीन खाते तयार करा",
      haveAccount: "आधीच खाते आहे का?",
      signInLink: "लॉगिन करा",
      signOutButton: "लॉग आउट",
    },
    pages: {
      today: {
        title: "दैनिक वितरण",
        subtitle: "सकाळ व संध्याकाळची 1-टॅप नोंदवही",
        morningShift: "सकाळ",
        eveningShift: "संध्याकाळ",
        todayBadge: "आज",
        yesterdayBadge: "काल",
        totalLitersLabel: "एकूण दूध वितरण",
        doneCountLabel: "पूर्ण",
        markAllRemaining: "उरलेल्या सर्वांना दिले म्हणून नोंदवा",
        markingAll: "जतन होत आहे...",
        pendingStatus: "बाकी",
        deliveredStatus: "दिले",
        absentStatus: "सुट्टी / बंद",
        extraStatus: "बदललेले",
        deliveredAction: "दिले",
        absentAction: "बंद",
        emptyTitle: "या शिफ्टमध्ये ग्राहक नाहीत",
        emptyBody:
          "1-टॅप वितरण नोंदवण्यासाठी या शिफ्टमध्ये सक्रिय ग्राहक जोडा.",
        addCustomersCta: "ग्राहक जोडा",
        editQtyTitle: "आजचे प्रमाण बदला",
        customQtyLabel: "प्रमाण (लिटर)",
        defaultChip: "डीफॉल्ट",
        saveQtyButton: "प्रमाण अपडेट करा",
        estimatedAmountLabel: "रक्कम",
        searchPlaceholder: "नाव, नंबर किंवा पत्त्याने ग्राहक शोधा...",
        noSearchResultsTitle: "ग्राहक सापडले नाहीत",
        noSearchResultsBody: "दुसरे नाव किंवा नंबर शोधा, किंवा शोध रिकामा करा.",
        clearSearch: "शोध रिकामा करा",
      },
      customers: {
        title: "ग्राहक",
        subtitle: "ग्राहक, रूट क्रम आणि विशेष दर",
        searchPlaceholder: "नाव किंवा नंबरने शोधा...",
        filterAll: "सर्व",
        filterMorning: "सकाळ",
        filterEvening: "संध्याकाळ",
        filterInactive: "निष्क्रिय",
        addCustomer: "नवीन ग्राहक",
        editCustomer: "ग्राहक बदला",
        nameLabel: "ग्राहकाचे नाव",
        namePlaceholder: "सुरेश शर्मा",
        phoneLabel: "10 अंकी मोबाईल नंबर",
        phonePlaceholder: "9876543210",
        addressLabel: "पत्ता / गल्ली",
        addressPlaceholder: "फ्लॅट 302, साई रेसिडेन्सी",
        milkTypeLabel: "दुधाचा प्रकार",
        defaultQtyLabel: "दैनिक प्रमाण (लिटर)",
        shiftLabel: "वितरण शिफ्ट",
        customRateLabel: "विशेष दर (ऐच्छिक, ₹/लि)",
        customRatePlaceholderPrefix: "डीफॉल्ट दर लागू",
        openingBalanceLabel: "मागील उधारी / बाकी (₹)",
        deactivateAction: "निष्क्रिय करा",
        reactivateAction: "सक्रिय करा",
        moveUp: "रूटमध्ये वर न्या",
        moveDown: "रूटमध्ये खाली न्या",
        emptyTitle: "ग्राहक सापडले नाहीत",
        emptyBody: "पहिले ग्राहक जोडण्यासाठी खाली + नवीन ग्राहक वर टॅप करा.",
        inactiveBadge: "निष्क्रिय",
        udhaarLabel: "मागील उधारी",
        defaultRateTag: "डीफॉल्ट",
        customRateTag: "विशेष",
      },
      bills: {
        title: "मासिक बिले",
        subtitle: "1-टॅप व्हॉट्सॲप बिले आणि उधारी जमा",
        totalBilledLabel: "एकूण बिल",
        totalCollectedLabel: "जमा",
        totalPendingLabel: "बाकी",
        searchPlaceholder: "ग्राहकाचे नाव किंवा नंबर शोधा...",
        filterAll: "सर्व",
        filterPending: "बाकी > 0",
        filterSettled: "पूर्ण जमा",
        currentMonthLabel: "हा महिना",
        prevPendingLabel: "मागील बाकी",
        paidLabel: "जमा",
        netPayableLabel: "एकूण देय",
        whatsappBillAction: "व्हॉट्सॲप बिल",
        recordPaymentAction: "जमा नोंदवा",
        emptyTitle: "बिले सापडली नाहीत",
        emptyBody:
          "मासिक बिले तयार करण्यासाठी ग्राहक जोडा आणि दैनिक वितरण नोंदवा.",
        paymentDrawerTitle: "जमा नोंदवा",
        fullAmountChip: "पूर्ण रक्कम",
        amountLabel: "मिळालेली रक्कम (₹)",
        paymentModeLabel: "पेमेंट प्रकार",
        cashMode: "रोख (Cash)",
        upiMode: "UPI",
        paymentDateLabel: "जमा तारीख",
        notesLabel: "टीप (ऐच्छिक)",
        notesPlaceholder: "उदा. GPay द्वारे जमा",
        savePaymentButton: "जमा जतन करा",
        paymentSavedToast: "जमा नोंदवली!",
        backToBills: "सर्व बिले",
        statementTitle: "मासिक तपशील",
        printPdfAction: "प्रिंट / PDF जतन",
        deliveriesSectionTitle: "दैनिक वितरण",
        paymentsSectionTitle: "मिळालेली रक्कम",
        noDeliveriesMonth: "या महिन्यात वितरण नोंद नाही.",
        noPaymentsMonth: "या महिन्यात जमा नोंद नाही.",
        deletePaymentConfirm: "काढायचे?",
        paymentDeletedToast: "जमा नोंद काढली.",
      },
      settings: {
        title: "डेअरी सेटिंग्ज",
        subtitle: "दुधाचे दर, UPI आयडी आणि भाषा",
        profileCardTitle: "डेअरी आणि संपर्क माहिती",
        ratesCardTitle: "डीफॉल्ट दुधाचे दर (₹ / लिटर)",
        languageCardTitle: "ॲपची भाषा",
        languageHelper: "English, हिन्दी आणि मराठी मधून भाषा निवडा.",
        cowRateLabel: "गायीचे दूध (₹/लि)",
        buffaloRateLabel: "म्हशीचे दूध (₹/लि)",
        upiLabel: "UPI आयडी",
        upiPlaceholder: "yadavdairy@okaxis",
        upiHelper: "मासिक व्हॉट्सॲप बिलावर त्वरित UPI पेमेंटसाठी वापरला जाईल.",
        saveSettingsButton: "सेटिंग्ज जतन करा",
        settingsSavedToast: "सेटिंग्ज जतन झाल्या!",
        notConfigured: "अद्याप सेट नाही",
      },
    },
  },
};

export function getDictionary(locale: Locale = DEFAULT_LOCALE): Dictionary {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
}
