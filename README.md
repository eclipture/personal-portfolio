# Murad Khudaverdov — Personal Portfolio

A responsive personal portfolio for Murad Khudaverdov, an Information Technology student at ADA University. The site presents educational background, qualifications, achievements, activities, interests, and selected projects in a creative technology-inspired design.

## Project overview

This project was created for a university portfolio assignment. It uses semantic HTML, custom CSS, and vanilla JavaScript to present personal information and an interactive digital logic challenge without a framework.

## Website features

- **Home page:** Personal introduction, profile photograph, navigation, and links to the About and Projects pages.
- **About page:** Education timeline, qualifications, achievements, activities, and areas of interest.
- **Interactive Logic Lab:** Three playable AND, OR, and combined-circuit challenges with binary switches, hints, feedback, and score.
- **Profile unlocking:** Completing the Logic Lab unlocks profile sections progressively. Visitors can also skip the game. Unlocked modules are kept for the current browser tab session.
- **Projects page:** Showcases the Logic Gates, Hour of Code, and Autonomous Robotics projects.
- **Responsive design:** Layouts adapt to desktop, tablet, and mobile screens.
- **Animations and accessibility:** Includes subtle reveal and hover effects, keyboard focus indicators, semantic markup, and reduced-motion support.
- **Beyond the Screen:** Two local image placeholders for personal-interest photographs.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript

No frontend frameworks or external JavaScript libraries are used. The page typography loads Space Grotesk, Manrope, and DM Mono from Google Fonts when an internet connection is available; local font fallbacks are defined in the stylesheet.

## Project structure

```text
personal-portfolio/
├── index.html
├── about.html
├── projects.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── images/
│   ├── profile.jpg
│   ├── logic-gates.jpg
│   ├── hour-of-code.jpg
│   └── robotics.jpg
└── README.md
```

The About page also references `images/interest-1.jpg` and
`images/interest-2.jpg` for the “Beyond the Screen” section. Those personal
photographs have not been added yet; place them at these paths before
publishing, or the browser will show missing-image placeholders.

## Run locally with VS Code

1. Open the project folder in Visual Studio Code.
2. Install the **Live Server** extension if it is not already installed.
3. In the file explorer, right-click `index.html` and choose **Open with Live Server**.
4. Use the site navigation to open the About and Projects pages.

You can also open `index.html` directly in a browser. Live Server is recommended while editing because it refreshes the browser as files change.

## Add or replace images

Place image files in the `images/` folder and keep the filenames used by the HTML:

- `profile.jpg` — profile photograph
- `logic-gates.jpg` — Logic Gates project image
- `hour-of-code.jpg` — Hour of Code project image
- `robotics.jpg` — Autonomous Robotics project image
- `interest-1.jpg` and `interest-2.jpg` — personal-interest photographs

The last two files are not included yet. Add your own photographs using these
exact filenames to make the About page’s photo section display correctly.

To replace a photograph later, overwrite the matching file while keeping its name and extension. If you choose a different filename or format, update the corresponding `src` path in the relevant HTML page. Update image `alt` text and captions so they accurately describe each real image.

## Deploy with GitHub Pages

1. Create a GitHub repository and add this project to it.
2. Push the project files to the repository's default branch.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the default branch and the repository root (`/`) as the publishing source, then save.
6. Wait for GitHub Pages to publish the site and copy the URL shown in the Pages settings.

The project uses relative links and local assets, so its pages are suitable for static hosting from the repository root.

## Live Demo

- **Live Website:** [https://eclipture.github.io/personal-portfolio/](https://eclipture.github.io/personal-portfolio/)
- **GitHub Repository:** [https://github.com/eclipture/personal-portfolio/](https://github.com/eclipture/personal-portfolio/)