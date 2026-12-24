/*
  Structural homepage content.

  V1 intentionally reuses the small set of media already in this repository.
  Replace the previewVideo/poster/image paths below with optimized final media.
  Project slides only store homepage art direction; their titles and metadata
  continue to come from PROJECTS via projectId.
*/
window.HOME = {
  heroSlides: [
    {
      type: "showreel",
      title: "Showreel 2024",
      meta: "Selected moving images",
      previewVideo: "assets/videos/hero.mp4",
      poster: "assets/images/hero/hero.jpg",
      href: "work.html",
      cta: "View work ↗",
      textTheme: "light",
      overlayStrength: 0.20
    },
    {
      type: "project",
      title: "Compile",
      projectId: "wyp",
      previewVideo: "assets/videos/penang13.mp4",
      poster: "assets/images/hero/profile.jpg",
      textTheme: "light",
      overlayStrength: 0.16
    },
    {
      type: "project",
      projectId: "littleforever",
      previewVideo: "assets/videos/hero.mp4",
      poster: "assets/images/profile/hero.jpg",
      textTheme: "dark",
      overlayStrength: 0.06
    },
    {
      type: "project",
      projectId: "reflections-1",
      previewVideo: "assets/videos/hero.mp4",
      poster: "assets/images/profile/profile.jpg",
      textTheme: "light",
      overlayStrength: 0.12
    },
    {
      type: "project",
      projectId: "littlebangla",
      previewVideo: "assets/videos/hero.mp4",
      poster: "assets/images/hero/hero.jpg",
      textTheme: "light",
      overlayStrength: 0.12
    }
  ],

  about: {
    eyebrow: "A short introduction",
    statement: "[PLACEHOLDER] A LARGE PERSONAL STATEMENT ABOUT THE WORK GOES HERE.",
    copy: "[PLACEHOLDER] Add a concise introduction to your practice, point of view, and the kinds of stories you want to make.",
    linkLabel: "About ↗",
    href: "about.html"
  },

  fragments: [
    { src: "assets/videos/penang13.mp4", poster: "assets/images/hero/hero.jpg", gridClass: "fragment-a" },
    { src: "assets/videos/upo.mp4", poster: "assets/images/hero/profile.jpg", gridClass: "fragment-b" },
    { src: "assets/videos/Chorki 6.mov", poster: "assets/images/profile/hero.jpg", gridClass: "fragment-c" },
    { src: "assets/videos/Chorki 2.mov", poster: "assets/images/profile/profile.jpg", gridClass: "fragment-d" },
    { src: "assets/videos/Food shit.mov", poster: "assets/images/hero/hero.jpg", gridClass: "fragment-e" }
  ],

  /* These cards reference existing projects; replace with dedicated vertical media later. */
  shortForm: [
    { projectId: "wyp", poster: "assets/images/hero/profile.jpg", previewVideo: "assets/videos/hero.mp4" },
    { projectId: "littleforever", poster: "assets/images/profile/profile.jpg", previewVideo: "assets/videos/hero.mp4" },
    { projectId: "reflections-1", poster: "assets/images/hero/hero.jpg", previewVideo: "assets/videos/hero.mp4" },
    { projectId: "littlebangla", poster: "assets/images/profile/hero.jpg", previewVideo: "assets/videos/hero.mp4" }
  ],

  featuredPhotos: [
    { photoId: "photo-1", gridClass: "home-photo-a" },
    { photoId: "photo-2", gridClass: "home-photo-b" },
    { image: "assets/images/hero/hero.jpg", alt: "[PLACEHOLDER] Selected portrait still", gridClass: "home-photo-c" },
    { image: "assets/images/hero/profile.jpg", alt: "[PLACEHOLDER] Selected portrait still", gridClass: "home-photo-d" },
    { image: "assets/images/profile/hero.jpg", alt: "[PLACEHOLDER] Selected photographic still", gridClass: "home-photo-e" }
  ],

  contact: {
    eyebrow: "Start a conversation",
    statement: "[PLACEHOLDER] HAVE SOMETHING IN MIND? LET'S MAKE SOMETHING.",
    youtube: "",
    vimeo: "",
    backgroundImage: ""
  }
};
