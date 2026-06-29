# PC Builder Pro

PC Builder Pro is an open-source, interactive PC build simulator built with plain HTML, CSS, and JavaScript. It lets you choose CPU, GPU, motherboard, RAM, storage, cooler, power supply, and case parts while previewing price, compatibility, power draw, and estimated game performance.

## Features

- Interactive part selection for a complete PC build
- Real-time compatibility and power warnings
- Price, performance, and power summaries
- Save/load build history locally
- Export and screenshot actions for sharing ideas

## Run locally

You can open the app directly in a browser by launching the file:

```bash
start index.html
```

Or serve it from a local web server:

```bash
python -m http.server 8000
```

Then open http://localhost:8000 in your browser.

## Publish to GitHub Pages

1. Create a new repository on GitHub.
2. Push this project to the repository.
3. In GitHub, open Settings > Pages.
4. Choose "Deploy from a branch" and select the main branch with the root folder.

This project also includes a GitHub Actions workflow that will publish the site automatically on future pushes to the main branch.

## License

This project is licensed under the MIT License. See the LICENSE file for details.
