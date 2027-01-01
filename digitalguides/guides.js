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
    title: "Build Your Elevator-Style Portfolio Website",
    categories: ["Tech"],
    image: "assets/travel-guide.webp",
    imageAlt: "Notebook and compass on a desk",
    summary: "Create an interactive elevator-style portfolio like Wantwotwee.com, with free hosting. All you need is a minimum subscription plan for Codex or Claude.",
    includes: [
      "Build your elevator-style portfolio with Codex, with an introduction to Skills.",
      "Add your projects, room designs and interactive animations.",
      "Publish your portfolio with free hosting."
    ],
    call: "Bring your portfolio idea. I’ll answer your questions and show you how I built the elevator experience on Wantwotwee.com.",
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
