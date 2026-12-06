// Text for /privacy/ and /terms/. Each section: { h, p?: [paragraphs], list?: [items], after?: [paragraphs after the list] }
// Update `updated` whenever you change a policy.
export const privacy = {
  title: "Privacy policy",
  updated: "6 December 2026",
  intro:
    "This policy explains what information Otterova collects when you visit www.otterova.com or contact us, how we use it, and the choices you have. We keep it short because we collect very little.",
  sections: [
    {
      h: "Who we are",
      p: [
        "Otterova is a software design and development studio based in Gurugram, Haryana, India, founded by Aman Mirza and co-founded by Aryan Mirza. In this policy, “Otterova”, “we” and “us” refer to the studio.",
      ],
    },
    {
      h: "Information we collect",
      p: ["We only collect information in the following ways:"],
      list: [
        "When you email, call or message us: your name, email address, phone number and anything you choose to tell us about your project.",
        "When you become a client: details needed to deliver the work and send invoices, such as your company name, billing address and tax details.",
        "Technical data: like every website, our hosting provider (Vercel) automatically records basic request data such as IP address, browser type and the pages requested. This is used for security and to keep the site running.",
      ],
    },
    {
      h: "Cookies and tracking",
      p: [
        "This website does not use advertising cookies, tracking pixels or analytics tools, and we do not build profiles of visitors. If we add analytics in the future, we will update this policy first.",
        "Fonts on this site are loaded from Google Fonts, which means your browser connects to Google’s servers to download them. Google’s own privacy policy applies to that connection.",
      ],
    },
    {
      h: "How we use your information",
      list: [
        "To reply to your enquiry and discuss your project.",
        "To prepare proposals, deliver services and provide support.",
        "To send invoices and meet legal, tax and accounting requirements.",
        "To keep the website secure and working properly.",
      ],
      after: ["We do not sell, rent or trade your personal information, and we do not send marketing emails unless you ask us to."],
    },
    {
      h: "Sharing your information",
      p: [
        "We share information only with service providers we need to run the studio, such as our website host, email provider and accounting tools, and only as much as they need to do their job. We may also disclose information if required by law or to protect our legal rights.",
      ],
    },
    {
      h: "How long we keep it",
      p: [
        "Enquiries that do not turn into a project are deleted within 24 months. Client records are kept for as long as the relationship lasts and afterwards for the period required by Indian tax and accounting law.",
      ],
    },
    {
      h: "Security",
      p: [
        "The site is served only over HTTPS, and we limit access to personal information to the people who need it. No method of transmission or storage is completely secure, but we take reasonable steps to protect your data.",
      ],
    },
    {
      h: "Your rights",
      p: [
        "Under India’s Digital Personal Data Protection Act, 2023 and other applicable laws, you can ask us to access, correct or delete the personal information we hold about you, or withdraw consent you have given. Email us and we will respond within 30 days.",
      ],
    },
    {
      h: "Children",
      p: ["Our services are meant for businesses. We do not knowingly collect personal information from children under 18."],
    },
    {
      h: "Changes to this policy",
      p: ["We may update this policy from time to time. The latest version will always be on this page, with the date it was last updated at the top."],
    },
  ],
};

export const terms = {
  title: "Terms of use",
  updated: "6 December 2026",
  intro:
    "These terms apply to your use of www.otterova.com. By using the website you agree to them. Work we do for clients is covered by a separate written proposal or agreement, which takes priority over these terms.",
  sections: [
    {
      h: "About us",
      p: ["This website is operated by Otterova, a software design and development studio based in Gurugram, Haryana, India."],
    },
    {
      h: "Using this website",
      p: ["You may browse and share this website for personal and business purposes. You agree not to:"],
      list: [
        "use the site in a way that breaks any law or harms others;",
        "try to gain unauthorised access to the site, its servers or related systems;",
        "copy large parts of the site, or scrape it with automated tools, without our written permission;",
        "upload or send malicious code, spam or misleading information through the site or our contact details.",
      ],
    },
    {
      h: "Intellectual property",
      p: [
        "The Otterova name, logo, otter mascot, design, text, animations and code of this website belong to Otterova unless stated otherwise. Project names, logos and screenshots shown in our portfolio belong to their respective owners and are shown with their permission to describe our work.",
      ],
    },
    {
      h: "Client projects",
      p: [
        "Information on this website about our services, timelines and process is general and is not an offer. The scope, price, payment schedule, ownership of deliverables, warranty and support for any project are set out in the written proposal or agreement for that project.",
      ],
    },
    {
      h: "Links to other websites",
      p: ["This site links to other websites, such as client projects and social media. We are not responsible for their content or privacy practices."],
    },
    {
      h: "No warranty",
      p: [
        "We work to keep this website accurate and available, but it is provided “as is”. We do not guarantee that it will always be available, error-free or up to date.",
      ],
    },
    {
      h: "Limitation of liability",
      p: [
        "To the extent allowed by law, Otterova is not liable for any indirect or consequential loss arising from your use of this website. Nothing in these terms limits liability that cannot be limited under law.",
      ],
    },
    {
      h: "Privacy",
      p: ["How we handle personal information is explained in our privacy policy."],
      link: { href: "/privacy/", label: "Read the privacy policy →" },
    },
    {
      h: "Governing law",
      p: ["These terms are governed by the laws of India. Any dispute will be handled by the courts of Gurugram, Haryana."],
    },
    {
      h: "Changes to these terms",
      p: ["We may update these terms from time to time. The latest version will always be on this page, with the date it was last updated at the top."],
    },
  ],
};
