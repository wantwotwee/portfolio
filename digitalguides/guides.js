/* ================================================================
   EDIT THIS FILE TO MANAGE YOUR GUIDES AND CONTACT DETAILS.
   Images should be placed in digitalguides/assets/.
   WhatsApp number: country code + number, without +, spaces or dashes.
   Telegram username: without the @ symbol.
   ================================================================ */

window.DIGITAL_GUIDE_CONFIG = {
  whatsappNumber: "6589202646",
  telegramUsername: "wantwotwee",
  currency: "S$",
  price: 20,
  format: "PDF guide + 10-minute one-on-one call"
};

window.DIGITAL_GUIDES = [
  {
    id: "cloudflare-github-pages",
    title: "Secure a cheap domain name with free server hosting",
    categories: ["Tech"],
    image: "assets/tech-guide.webp",
    imageAlt: "Laptop showing a domain connection diagram",
    summary: "Learn how to get a .com domain from around S$20 per year and publish your website with free web hosting. Domain prices vary by name and renewal rate.",
    includes: [
      "Find and register an affordable .com domain.",
      "Connect your domain to free hosting for your website.",
      "Enable HTTPS and check that your website loads securely."
    ],
    call: "Bring your domain and hosting questions. I’ll show you how I connect a domain to a live website and help you understand your next steps.",
    published: "2026-07-14",
    featured: 1
  },
  {
    id: "website-creator",
    title: "Build Your First Website",
    categories: ["Tech"],
    image: "assets/travel-guide.webp",
    imageAlt: "Notebook and compass on a desk",
    summary: "Go from a blank page to a live website you can update yourself.",
    includes: [
      "Choose a website platform and hosting that fit your budget.",
      "Build a landing page and make the design your own.",
      "Connect your domain and enable HTTPS."
    ],
    call: "Tell me what you want to build. I’ll answer your questions and show you how I put together a landing page.",
    published: "2026-07-10",
    featured: 2
  },
  {
    id: "image-generator",
    title: "Generate AI Images Offline",
    categories: ["Tech"],
    image: "assets/handcraft-guide.webp",
    imageAlt: "Sketchbook and tools on a workbench",
    summary: "Create images on your own computer without sending prompts to an online service.",
    includes: [
      "Choose an open-source model for your computer.",
      "Download the tools and install the image generator.",
      "Create your first image offline and try different styles."
    ],
    call: "Bring an idea for an image. I’ll show you how I choose a model and adjust the settings for the look you want.",
    published: "2026-07-05",
    featured: 3
  }
];
