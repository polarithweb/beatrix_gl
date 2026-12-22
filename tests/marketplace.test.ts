import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  sanitizeText,
  sanitizeSlug,
  isValidImageUrlOrDataUri,
  getMinWithdrawalInCurrency,
  MIN_WITHDRAWAL_INR,
  FIELD_LIMITS,
  DEFAULT_BRAND_LOGO_PATH,
  formatFirebaseAuthError,
  extractReadableErrorMessage,
} from '../src/types';

describe('Marketplace Security & Validation Utilities', () => {
  it('strips HTML angle brackets and trims/caps text to prevent XSS', () => {
    const dirty = '  <script>alert("xss")</script>Hello World  ';
    const cleaned = sanitizeText(dirty, 50);
    assert.equal(cleaned.includes('<'), false);
    assert.equal(cleaned.includes('>'), false);
    assert.equal(cleaned, 'scriptalert("xss")/scriptHello World');
  });

  it('caps buyer-seller chat messages at FIELD_LIMITS.CHAT_MESSAGE_MAX and previews at CONVERSATION_PREVIEW_MAX', () => {
    assert.equal(FIELD_LIMITS.CHAT_MESSAGE_MAX, 1000);
    assert.equal(FIELD_LIMITS.CONVERSATION_PREVIEW_MAX, 500);
    const oversized = '<img src=x onerror=alert(1)>' + 'a'.repeat(1500);
    const sanitized = sanitizeText(oversized, FIELD_LIMITS.CHAT_MESSAGE_MAX);
    assert.equal(sanitized.length, FIELD_LIMITS.CHAT_MESSAGE_MAX);
    assert.equal(sanitized.includes('<'), false);
    assert.equal(sanitized.includes('>'), false);
  });

  it('generates URL-safe lowercase slugs', () => {
    assert.equal(sanitizeSlug('Grand Theft Auto 5'), 'grand-theft-auto-5');
    assert.equal(sanitizeSlug('PlayerUnknown\'s Battlegrounds'), 'playerunknowns-battlegrounds');
    assert.equal(sanitizeSlug('   !!!   '), 'item');
  });

  it('rejects javascript: and invalid URLs while allowing https, relative paths, and image data URIs', () => {
    assert.equal(isValidImageUrlOrDataUri('https://example.com/img.png'), true);
    assert.equal(isValidImageUrlOrDataUri('/assets/banner.jpg'), true);
    assert.equal(isValidImageUrlOrDataUri(`./${DEFAULT_BRAND_LOGO_PATH}`), true);
    assert.equal(isValidImageUrlOrDataUri('data:image/jpeg;base64,/9j/4AAQ'), true);
    assert.equal(isValidImageUrlOrDataUri(''), true);
    assert.equal(isValidImageUrlOrDataUri('javascript:alert(1)'), false);
    assert.equal(isValidImageUrlOrDataUri('data:text/html,<script>'), false);
  });

  it('calculates minimum withdrawal limit accurately across currencies', () => {
    assert.equal(getMinWithdrawalInCurrency('INR'), MIN_WITHDRAWAL_INR);
    const usdMin = getMinWithdrawalInCurrency('USD');
    assert.ok(usdMin > 10 && usdMin < 15);
  });

  it('formats Firebase Auth errors clearly and suppresses user-cancelled popups', () => {
    assert.equal(
      formatFirebaseAuthError({ code: 'auth/popup-closed-by-user' }, 'polarithweb.github.io'),
      null
    );
    assert.equal(
      formatFirebaseAuthError({ code: 'auth/cancelled-popup-request' }, 'polarithweb.github.io'),
      null
    );

    const unauthorized = formatFirebaseAuthError(
      { code: 'auth/unauthorized-domain', message: 'Firebase: Error (auth/unauthorized-domain).' },
      'polarithweb.github.io'
    );
    assert.ok(unauthorized && unauthorized.includes('polarithweb.github.io'));
    assert.ok(unauthorized && unauthorized.includes('Authorized domains'));

    const blocked = formatFirebaseAuthError(
      { code: 'auth/popup-blocked' },
      'polarithweb.github.io'
    );
    assert.ok(blocked && blocked.includes('allow popups'));

    const referrer = formatFirebaseAuthError(
      new Error('auth/requests-from-referer-https://polarithweb.github.io-are-blocked'),
      'polarithweb.github.io'
    );
    assert.ok(referrer && referrer.includes('API key'));
  });

  it('extracts human-readable messages from JSON-serialized Firestore errors and standard Errors', () => {
    const jsonErr = new Error(
      JSON.stringify({
        error: 'Missing or insufficient permissions.',
        operationType: 'list',
        path: 'sellerApplications',
      })
    );
    assert.equal(
      extractReadableErrorMessage(jsonErr),
      'Missing or insufficient permissions. (sellerApplications)'
    );
    assert.equal(extractReadableErrorMessage(new Error('Plain failure')), 'Plain failure');
    assert.equal(extractReadableErrorMessage('', 'Fallback msg'), 'Fallback msg');
  });
});

describe('Games Catalogue & Top 20 Integrity', () => {
  it('includes all CSV game titles, the full GTA series, and 100% verified logo coverage', async () => {
    const { GAME_LOGOS } = await import('../src/data/gameLogos');
    const catalogueSource = fs.readFileSync(
      path.resolve('src/data/gamesCatalogue.ts'),
      'utf-8'
    );
    const csvSource = fs.readFileSync(
      path.resolve('public/assets/aistudio/eldorado_games_catalogue_4c3fad1b.csv'),
      'utf-8'
    );

    const csvTitles = csvSource
      .split(/\r?\n/)
      .slice(1)
      .map((line) => line.trim())
      .filter(Boolean);

    const rawTitlesBlock =
      catalogueSource.split('export const RAW_CATALOGUE_TITLES: string[] = [')[1]?.split('];')[0] ||
      '';
    const catalogueTitles = [...rawTitlesBlock.matchAll(/^\s*'((?:[^'\\\r\n]|\\.)+)',$/gm)].map(
      (match) => match[1].replace(/\\'/g, "'")
    );

    const titleToSlug = (title: string): string =>
      title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/[\s_]+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');

    const gtaSeriesTitles = [
      'Grand Theft Auto',
      'Grand Theft Auto 2',
      'Grand Theft Auto 5',
      'Grand Theft Auto Advance',
      'Grand Theft Auto III',
      'Grand Theft Auto IV',
      'Grand Theft Auto IV: The Lost and Damned',
      'Grand Theft Auto Online',
      'Grand Theft Auto VI',
      'Grand Theft Auto: Chinatown Wars',
      'Grand Theft Auto: Episodes from Liberty City',
      'Grand Theft Auto: Liberty City Stories',
      'Grand Theft Auto: London 1961',
      'Grand Theft Auto: London 1969',
      'Grand Theft Auto: San Andreas',
      'Grand Theft Auto: The Ballad of Gay Tony',
      'Grand Theft Auto: The Trilogy - The Definitive Edition',
      'Grand Theft Auto: Vice City',
      'Grand Theft Auto: Vice City Stories',
    ];

    const top20Section =
      catalogueSource.split('export const TOP_20_PROMINENT_GAMES')[1]?.split('];')[0] || '';
    const top20Slugs = [...top20Section.matchAll(/slug:\s*'([a-z0-9-]+)'/g)].map((m) => m[1]);

    assert.equal(csvTitles.length, 338);
    assert.equal(catalogueTitles.length, 357);
    assert.ok(catalogueTitles.includes('Valorant'), 'Expected catalogue to include Valorant');
    assert.equal(top20Slugs.length, 20);
    assert.match(catalogueSource, /iconUrl:\s*GAME_LOGOS\[slug\]\s*\|\|\s*''/);
    assert.match(catalogueSource, /bannerUrl:\s*''/);
    assert.match(catalogueSource, /featured:\s*false/);
    for (const [slug, url] of Object.entries(GAME_LOGOS)) {
      assert.match(slug, /^[a-z0-9-]+$/);
      assert.match(url, /^https:\/\//);
    }
    for (const slug of top20Slugs) {
      assert.ok(
        Boolean(GAME_LOGOS[slug]),
        `Expected verified logo for Top 20 game ${slug}`
      );
    }
    for (const title of csvTitles) {
      assert.ok(
        catalogueTitles.includes(title),
        `Expected catalogue to include CSV title ${title}`
      );
    }
    for (const gtaTitle of gtaSeriesTitles) {
      assert.ok(
        catalogueTitles.includes(gtaTitle),
        `Expected catalogue to include GTA series title ${gtaTitle}`
      );
    }
    for (const title of catalogueTitles) {
      const slug = titleToSlug(title);
      const logoUrl = GAME_LOGOS[slug];
      assert.ok(
        Boolean(logoUrl) && logoUrl.startsWith('https://'),
        `Expected verified https logo for catalogue game ${title} (${slug})`
      );
    }
  });

  it('defines 20 prominent games for the swipeable showcase with 20 unique non-repeating images', () => {
    const catalogueSource = fs.readFileSync(
      path.resolve('src/data/gamesCatalogue.ts'),
      'utf-8'
    );
    const idMatches = catalogueSource.match(/imageUrl:\s*([a-zA-Z0-9_]+),/g) || [];
    assert.equal(idMatches.length, 20);
    const uniqueImageRefs = new Set(idMatches.map((m) => m.trim()));
    assert.equal(uniqueImageRefs.size, 20);
  });

  it('matches games by alternate names, acronyms, and Roman/Arabic numerals (e.g., mcpe -> Minecraft, GTA V -> Grand Theft Auto 5)', () => {
    const catalogueSource = fs.readFileSync(
      path.resolve('src/data/gamesCatalogue.ts'),
      'utf-8'
    );
    assert.match(catalogueSource, /export const GAME_SEARCH_ALIASES/);
    assert.match(catalogueSource, /'mcpe'/);
    assert.match(catalogueSource, /'gta v'/);
    assert.match(catalogueSource, /'csgo'/);
    assert.match(catalogueSource, /'osrs'/);
    assert.match(catalogueSource, /'bgmi'/);
    assert.match(catalogueSource, /export function scoreGameSearchMatch/);
    assert.match(catalogueSource, /export function matchesGameQuery/);

    const homeSource = fs.readFileSync(path.resolve('src/pages/HomePage.tsx'), 'utf-8');
    const navbarSource = fs.readFileSync(path.resolve('src/components/Navbar.tsx'), 'utf-8');
    const sellerSource = fs.readFileSync(
      path.resolve('src/pages/SellerDashboardPage.tsx'),
      'utf-8'
    );
    const adminSource = fs.readFileSync(path.resolve('src/pages/AdminPage.tsx'), 'utf-8');

    assert.match(homeSource, /scoreGameSearchMatch/);
    assert.match(homeSource, /matchesGameQuery/);
    assert.match(navbarSource, /scoreGameSearchMatch/);
    assert.match(sellerSource, /scoreGameSearchMatch/);
    assert.match(adminSource, /scoreGameSearchMatch/);
  });
});

describe('Seller Studio & Buyer-Seller Chat Integration', () => {
  it('registers /seller and /chat routes in App.tsx and navigation entries in Navbar.tsx', () => {
    const appSource = fs.readFileSync(path.resolve('src/App.tsx'), 'utf-8');
    const navbarSource = fs.readFileSync(path.resolve('src/components/Navbar.tsx'), 'utf-8');

    assert.match(appSource, /path="\/seller"\s+element=\{<SellerDashboardPage\s*\/>\}/);
    assert.match(appSource, /path="\/chat"\s+element=\{<ChatPage\s*\/>\}/);
    assert.match(navbarSource, /to="\/chat"/);
    assert.match(navbarSource, /to="\/seller"/);
  });

  it('enforces seller ownership, KYC resubmission, and chat isolation in firestore.rules', () => {
    const rulesSource = fs.readFileSync(path.resolve('firestore.rules'), 'utf-8');

    assert.match(rulesSource, /function isActiveSeller\(\)/);
    assert.match(rulesSource, /match \/conversations\/\{conversationId\}/);
    assert.match(rulesSource, /match \/messages\/\{messageId\}/);
    assert.match(rulesSource, /incoming\(\)\.sellerUid == request\.auth\.uid/);
    assert.match(rulesSource, /existing\(\)\.sellerUid == request\.auth\.uid/);
    assert.match(rulesSource, /existing\(\)\.status in \['Pending', 'Rejected'\]/);
    assert.match(rulesSource, /incoming\(\)\.status == 'Pending'/);
  });

  it('synchronizes seller verification applications, approvals, bans, and admin auth state', () => {
    const contextSource = fs.readFileSync(
      path.resolve('src/context/MarketplaceContext.tsx'),
      'utf-8'
    );
    const adminSource = fs.readFileSync(path.resolve('src/pages/AdminPage.tsx'), 'utf-8');
    const becomeSellerSource = fs.readFileSync(
      path.resolve('src/pages/BecomeSellerPage.tsx'),
      'utf-8'
    );

    assert.match(contextSource, /adminSyncError/);
    assert.match(contextSource, /retryAdminSync/);
    assert.match(contextSource, /getDocs\(query\(collection\(db,\s*'sellerApplications'\),\s*limit\(200\)\)\)/);
    assert.match(contextSource, /existingSnap\.exists\(\)/);
    assert.match(contextSource, /existingSellerSnap\.exists\(\)/);
    assert.match(contextSource, /existingGameSnap\.exists\(\)/);
    assert.match(contextSource, /writeBatch\(db\)/);
    assert.match(contextSource, /runTransaction\(db,/);
    assert.match(adminSource, /isAdminAuthorized && user/);
    assert.match(adminSource, /Pending Seller KYC/);
    assert.match(adminSource, /Sync Applications Now/);
    assert.match(becomeSellerSource, /Previous Application Rejected/);
  });

  it('isolates seller PII in firestore.rules, bounds chat listeners, scopes buyer orders, and wraps App in ErrorBoundary', () => {
    const rulesSource = fs.readFileSync(path.resolve('firestore.rules'), 'utf-8');
    const appSource = fs.readFileSync(path.resolve('src/App.tsx'), 'utf-8');
    const ordersSource = fs.readFileSync(path.resolve('src/pages/OrdersPage.tsx'), 'utf-8');
    const chatSource = fs.readFileSync(path.resolve('src/pages/ChatPage.tsx'), 'utf-8');

    const sellersRuleBlock =
      rulesSource.split('match /sellers/{sellerId}')[1]?.split('match /wallets/{walletId}')[0] || '';
    assert.equal(sellersRuleBlock.includes('allow list: if true;'), false);
    assert.match(sellersRuleBlock, /allow list: if isVerifiedUser\(\) && isAdmin\(\);/);
    assert.match(rulesSource, /incoming\(\)\.stock < existing\(\)\.stock/);
    assert.match(appSource, /<ErrorBoundary>/);
    assert.match(ordersSource, /o\.buyerUid === user\.uid/);
    assert.match(chatSource, /limit\(200\)/);
  });
});

describe('Deployment & GitHub Actions Readiness', () => {
  it('configures .github/workflows/deploy.yml with full verification gates and ERESOLVE-safe install', () => {
    const workflow = fs.readFileSync(
      path.resolve('.github/workflows/deploy.yml'),
      'utf-8'
    );
    const rulesWorkflow = fs.readFileSync(
      path.resolve('.github/workflows/firebase-rules.yml'),
      'utf-8'
    );
    const npmrc = fs.readFileSync(path.resolve('.npmrc'), 'utf-8');

    assert.match(npmrc, /legacy-peer-deps=true/);
    assert.equal(workflow.includes('cache: "npm"'), false);
    assert.match(workflow, /--legacy-peer-deps/);
    assert.match(rulesWorkflow, /--legacy-peer-deps/);
    assert.match(workflow, /enablement:\s*true/);
    assert.match(workflow, /npm run lint\b/);
    assert.match(workflow, /npm run lint:rules\b/);
    assert.match(workflow, /npm test\b/);
    assert.match(workflow, /npm run build\b/);
    assert.match(workflow, /actions\/deploy-pages@v4/);
  });

  it('uses HashRouter and BASE_URL-relative public asset paths across App, Navbar, Footer, and index.html', () => {
    const appSource = fs.readFileSync(path.resolve('src/App.tsx'), 'utf-8');
    const navbarSource = fs.readFileSync(path.resolve('src/components/Navbar.tsx'), 'utf-8');
    const footerSource = fs.readFileSync(path.resolve('src/components/Footer.tsx'), 'utf-8');
    const indexHtmlSource = fs.readFileSync(path.resolve('index.html'), 'utf-8');

    assert.match(appSource, /HashRouter/);
    assert.match(appSource, /hardtekk_gaming_bg_1796620968688\.jpg/);
    assert.equal(appSource.includes('src="/assets/'), false);

    const brandWordmarkSource = fs.readFileSync(path.resolve('src/components/BrandWordmark.tsx'), 'utf-8');
    assert.match(brandWordmarkSource, /<svg/);
    assert.equal(navbarSource.includes('DEFAULT_BRAND_LOGO_PATH'), false);
    assert.match(navbarSource, /BrandWordmark/);
    assert.match(navbarSource, /<header\s+className="bg-black\b/);
    assert.equal(navbarSource.includes('src="/assets/'), false);
    assert.equal(footerSource.includes('DEFAULT_BRAND_LOGO_PATH'), false);
    assert.match(footerSource, /BrandWordmark/);
    assert.equal(footerSource.includes('src="/assets/'), false);
    assert.equal(indexHtmlSource.includes('IMG_20261113_114213_0165f38a.jpg'), false);
    assert.match(indexHtmlSource, /data:image\/svg\+xml/);
  });

  it('binds firebase.json to the provisioned named Firestore database', () => {
    const firebaseJson = JSON.parse(
      fs.readFileSync(path.resolve('firebase.json'), 'utf-8')
    );
    const appletConfig = JSON.parse(
      fs.readFileSync(path.resolve('firebase-applet-config.json'), 'utf-8')
    );
    assert.equal(firebaseJson.firestore.database, appletConfig.firestoreDatabaseId);
    assert.equal(firebaseJson.firestore.rules, 'firestore.rules');
    assert.equal(firebaseJson.hosting.public, 'dist');
  });

  it('defines dark hardtekk storefront boxes, search bars, and inputs with crisp contrast', () => {
    const indexCss = fs.readFileSync(path.resolve('src/index.css'), 'utf-8');
    const appSource = fs.readFileSync(path.resolve('src/App.tsx'), 'utf-8');
    const homeSource = fs.readFileSync(path.resolve('src/pages/HomePage.tsx'), 'utf-8');
    const footerSource = fs.readFileSync(path.resolve('src/components/Footer.tsx'), 'utf-8');
    const navbarSource = fs.readFileSync(path.resolve('src/components/Navbar.tsx'), 'utf-8');
    const sellerSource = fs.readFileSync(path.resolve('src/pages/SellerDashboardPage.tsx'), 'utf-8');
    const walletSource = fs.readFileSync(path.resolve('src/pages/WalletPage.tsx'), 'utf-8');
    const chatSource = fs.readFileSync(path.resolve('src/pages/ChatPage.tsx'), 'utf-8');
    const ordersSource = fs.readFileSync(path.resolve('src/pages/OrdersPage.tsx'), 'utf-8');
    const gameMarketSource = fs.readFileSync(path.resolve('src/pages/GameMarketplacePage.tsx'), 'utf-8');
    const listingDetailSource = fs.readFileSync(path.resolve('src/pages/ListingDetailPage.tsx'), 'utf-8');
    const becomeSellerSource = fs.readFileSync(path.resolve('src/pages/BecomeSellerPage.tsx'), 'utf-8');

    assert.match(indexCss, /\.black-box\s*\{/);
    assert.match(indexCss, /\.black-box-strong\s*\{/);
    assert.match(indexCss, /\.black-subbox\s*\{/);
    assert.match(indexCss, /\.black-input\s*\{/);
    assert.match(indexCss, /color-scheme:\s*dark/);
    assert.match(indexCss, /repeating-linear-gradient\(\s*-45deg/);
    assert.match(indexCss, /backdrop-filter:\s*blur\(/);
    assert.match(indexCss, /\.text-on-silk-white\s*\{/);
    assert.match(indexCss, /\.gaming-vibe-card\s*\{/);
    assert.match(indexCss, /\.frosted-storefront\s+:is\(h1/);
    assert.match(appSource, /frosted-storefront/);
    assert.match(appSource, /hardtekk_gaming_bg_1796620968688\.jpg/);
    assert.match(homeSource, /black-box-strong/);
    assert.match(homeSource, /black-box\b/);
    assert.match(homeSource, /black-input\b/);
    assert.match(homeSource, /border-t-2 border-l-2 border-red-500/);
    assert.match(homeSource, /gaming-vibe-card/);
    assert.equal(homeSource.includes('radial-gradient(ellipse'), false);
    assert.match(homeSource, /grid grid-cols-4 gap-1\.5 sm:gap-3/);
    assert.ok(homeSource.indexOf('aria-label="Popular Games"') < homeSource.indexOf('aria-label="Marketplace Highlights"'));
    assert.match(homeSource, /polygon\(\$\{rollHeight\}px 0, 100% 0, calc\(100% - \$\{rollHeight\}px\) 100%, 0 100%\)/);
    assert.match(homeSource, /border-y-2 border-white\/85/);
    assert.equal(footerSource.includes('TradeShield 100% Buyer Protection'), false);
    assert.equal(footerSource.includes('Verified Instant'), false);
    assert.match(footerSource, /Copyright holder:\s*Polarith Web/);
    assert.match(footerSource, /href="https:\/\/polarithweb\.github\.io"/);
    assert.match(footerSource, /<footer\s+className="bg-black text-white/);
    assert.match(navbarSource, /className="relative w-full max-w-md bg-black text-white/);
    const headerBlock = navbarSource.split('<header')[1]?.split('</header>')[0] || '';
    const drawerBlock =
      navbarSource.split('Sliding Side Page Container')[1]?.split('Popup Screen Modal')[0] || '';
    const popupBlock = navbarSource.split('Popup Screen Modal')[1] || '';
    assert.equal(headerBlock.includes('signOutUser'), false);
    assert.equal(headerBlock.includes('WalletIcon'), false);
    assert.match(headerBlock, /to="\/wallet"/);
    assert.match(drawerBlock, /Log Out/);
    assert.match(drawerBlock, /mailto:polarithweb@gmail\.com/);
    assert.match(drawerBlock, />Feedback</);
    assert.equal(drawerBlock.includes('<svg'), false);
    assert.equal(drawerBlock.includes('BrandWordmark'), false);
    assert.equal(drawerBlock.includes('<ChevronRight'), false);
    assert.equal(drawerBlock.includes('<LogOut'), false);
    assert.equal(drawerBlock.includes('<X'), false);
    assert.equal(popupBlock.includes('<svg'), false);
    assert.equal(popupBlock.includes('<ShieldCheck'), false);
    assert.equal(popupBlock.includes('<Search'), false);
    assert.equal(popupBlock.includes('<X'), false);
    assert.equal(navbarSource.includes('rounded-full'), false);
    assert.equal(footerSource.includes('rounded-full'), false);
    assert.equal(homeSource.includes('rounded-full'), false);
    assert.equal(homeSource.includes('PackageOpen'), false);
    assert.equal(ordersSource.includes('ShoppingBag'), false);
    assert.equal(ordersSource.includes('black-circle'), false);
    assert.match(ordersSource, /black-box-strong/);
    assert.match(ordersSource, /black-input\b/);
    assert.match(ordersSource, /border-t-2 border-l-2 border-red-500/);
    assert.match(sellerSource, /black-box-strong/);
    assert.match(walletSource, /black-box-strong/);
    assert.match(chatSource, /black-box-strong/);
    assert.match(gameMarketSource, /black-box-strong/);
    assert.match(listingDetailSource, /black-box-strong/);
    assert.match(becomeSellerSource, /black-box-strong/);
    for (const src of [
      homeSource,
      ordersSource,
      gameMarketSource,
      listingDetailSource,
      chatSource,
      walletSource,
      becomeSellerSource,
      sellerSource,
    ]) {
      assert.equal(src.includes('frosted-glass'), false);
    }

    const indexHtmlSource = fs.readFileSync(path.resolve('index.html'), 'utf-8');
    const rushIntroSource = fs.readFileSync(
      path.resolve('src/components/HardtekkRushIntro.tsx'),
      'utf-8'
    );
    assert.match(indexHtmlSource, /Orbitron/);
    assert.match(indexCss, /\.font-hardtekk\s*\{/);
    assert.match(indexCss, /@keyframes\s+hardtekk-float/);
    assert.match(indexCss, /@keyframes\s+hardtekk-rush-text/);
    assert.match(indexCss, /@keyframes\s+hardtekk-light-tail/);
    assert.match(homeSource, /font-hardtekk\s+animate-hardtekk-float/);
    assert.match(homeSource, />[\s\n]*Wassup Gamerz!![\s\n]*<\/h2>/);
    assert.equal(homeSource.includes('Scroll down to explore marketplace offers'), false);
    assert.equal(homeSource.includes('ElectricThunderEffect'), false);
    assert.equal(homeSource.includes('animate-hardtekk-power-aura'), false);
    assert.equal(fs.existsSync(path.resolve('src/components/ElectricThunderEffect.tsx')), false);
    assert.match(appSource, /HardtekkRushIntro/);
    assert.match(rushIntroSource, /Hello Gamerz!!/);
    assert.match(rushIntroSource, /animate-hardtekk-light-tail/);
    assert.match(rushIntroSource, /animate-hardtekk-rush-text/);
    assert.match(rushIntroSource, /localStorage/);

    const blueprintSource = fs.readFileSync(path.resolve('firebase-blueprint.json'), 'utf-8');
    const rulesSource = fs.readFileSync(path.resolve('firestore.rules'), 'utf-8');
    const contextSource = fs.readFileSync(path.resolve('src/context/MarketplaceContext.tsx'), 'utf-8');
    const adminSource = fs.readFileSync(path.resolve('src/pages/AdminPage.tsx'), 'utf-8');

    assert.match(blueprintSource, /"AdminNotification"/);
    assert.match(blueprintSource, /"\/notifications\/\{notificationId\}"/);
    assert.match(rulesSource, /function isValidNotification\(/);
    assert.match(rulesSource, /match \/notifications\/\{notificationId\}/);
    assert.match(contextSource, /sendNotification/);
    assert.match(contextSource, /deleteNotification/);
    assert.match(contextSource, /markNotificationsRead/);
    assert.match(contextSource, /unreadNotificationCount/);
    assert.match(headerBlock, /aria-label="Open Notifications"/);
    assert.match(headerBlock, /<Bell\b/);
    assert.ok(headerBlock.indexOf('to="/chat"') < headerBlock.indexOf('aria-label="Open Notifications"'));
    assert.match(navbarSource, /aria-label="Notifications"/);
    assert.match(adminSource, /8\. Notifications/);
    assert.match(adminSource, /Send Notification/);
    assert.match(adminSource, /All Users \(Broadcast\)/);
  });
});

