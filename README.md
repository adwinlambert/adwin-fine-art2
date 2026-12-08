# Adwin Lambert — Fine Art Portfolio

Bilingual (English / Indonesian) static portfolio focused on Adwin Lambert's fine-art practice and the world of Buma. Artwork and exhibition content is stored as JSON and can be edited through Decap CMS.

## Included
- Responsive editorial-style portfolio site
- EN / ID language switch
- Artwork gallery with year and availability filters, detail dialog, and optional price field
- Artist statement, Buma story, exhibition history, contact links
- Decap CMS at `/admin/` for editing profile, Buma story, artworks, and exhibitions
- Artwork images extracted from the supplied 20-page portfolio PDF

## Deploy
1. Create a GitHub repository named `adwin-fine-art` and upload this folder's contents to its `main` branch.
2. Import the repository into Netlify and deploy with the publish directory set to `.`.
3. In `admin/config.yml`, replace `YOUR_GITHUB_USERNAME` and `YOUR-NETLIFY-SITE` with the actual GitHub owner and Netlify site hostname.
4. In Netlify, configure GitHub as an OAuth authentication provider. Create a GitHub OAuth App with the Netlify site URL as Homepage URL and `https://api.netlify.com/auth/done` as Authorization callback URL; enter its Client ID and Client Secret in Netlify's authentication provider settings.
5. Open `/admin/` on the deployed site and sign in with the GitHub account that has write access to the repository.

Decap's GitHub backend requires an OAuth authentication server. The config is prepared for Netlify's OAuth service; it will not authenticate until the OAuth provider is configured. See https://decapcms.org/docs/github-backend/ and https://decapcms.org/docs/choosing-a-backend/.

## Important content notes
- The supplied PDF labels several later artwork sections with broad year ranges that do not match the individual artwork years printed below the paintings. This site uses each artwork's individual printed year where visible.
- The exhibition list is transcribed from pages 3–5. Please review spelling and venue details before public launch.
- The site does not expose price unless a price value is entered for that artwork.
- No separate digital-asset, Lumen, branding, merchandise, or commercial-project sections are included.
