/** HTML paths for statically published v3 scorecards, keyed by prospect / report id. */
// Static Advanced Prop Tech pages (Oct 15, 2026): teaser on the prospect id, paid full report on its own key.
export const STATIC_V3_PAGES: Record<string, string> = {
  // Proceed Access (Oct 8, 2026): open full report, no paywall. Also special-cased in the v3 route.
  '6d7c0a3a-4202-4d6a-a193-a5cf84c51027': 'content/scorecard-v3/proceed-access.html',
  // Power Access Control (Oct 9, 2026): open full report (legacy). Also special-cased in the v3 route.
  'df94e858-fc38-430e-889b-13277e222de6': 'content/scorecard-v3/power-access-control.html',
  '51d29370-2667-4876-b062-d6fce081b48f': 'content/scorecard-v3/advanced-prop-tech-teaser.html',
  '3a6bc142-42f8-410e-836e-1f6306191df7': 'content/scorecard-v3/advanced-prop-tech-full.html',
  // Clean As New (Oct 18, 2026): teaser on the prospect id, paid full report on its own key.
  '4116f401-2738-4d10-85c0-6bd50363568e': 'content/scorecard-v3/clean-as-new-teaser.html',
  '48b57233-e408-47cb-bb45-4c3595d9fee5': 'content/scorecard-v3/clean-as-new-full.html',
  // Bayline Mobile Notary (Oct 20, 2026): teaser on the prospect id, paid full report on its own key.
  'e334a160-ca64-46e5-a369-7d1c90f9c533': 'content/scorecard-v3/bayline-mobile-notary-teaser.html',
  'b06f2649-755d-4e07-b76c-56dc09d0e69a': 'content/scorecard-v3/bayline-mobile-notary-full.html',
  // I Do Floors & Co (Oct 23, 2026): teaser on the prospect id, paid full report on its own key.
  '0c06b610-a619-412c-92de-b82d311fc655': 'content/scorecard-v3/i-do-floors-co-teaser.html',
  '41b7c335-ba17-4d56-87e8-eaea6bd11e2b': 'content/scorecard-v3/i-do-floors-co-full.html',
  // Marketing Partner LLC (Oct 24, 2026): teaser on the prospect id, paid full report on its own key.
  'd36c402c-056a-4fdf-b412-9ae4e609fb34': 'content/scorecard-v3/marketing-partner-llc-teaser.html',
  'eba7f07a-2742-4b9b-bcf5-0f25eaf24418': 'content/scorecard-v3/marketing-partner-llc-full.html',
  // Gridmark (Oct 24, 2026): teaser on the prospect id, paid full report on its own key.
  'bd2a2c30-4fa2-41d3-a479-6fdbdd25cd9a': 'content/scorecard-v3/gridmark-teaser.html',
  'a776fc01-b2a6-4d57-8abb-870dfeec9825': 'content/scorecard-v3/gridmark-full.html',
  // Pamba (Oct 27, 2026): teaser on its own id, paid full report on its own key.
  'daf11a04-c03c-4ec7-87da-435cfac322da': 'content/scorecard-v3/pamba-teaser.html',
  '3f8e62cf-3e06-4be3-b5e6-01fcdbab5e9f': 'content/scorecard-v3/pamba-full.html',
  // LunaLeila (Oct 29, 2026): teaser on its own id, paid full report on its own key.
  '11f68e59-dfd6-4385-a7a6-3a25617fc7e4': 'content/scorecard-v3/lunaleila-teaser.html',
  '5669657b-6b4f-40d5-846a-aaf109e89f7b': 'content/scorecard-v3/lunaleila-full.html',
  // Sebring International Golf Resort (Oct 30, 2026): open full report, no paywall.
  '5df12ac9-687c-414d-a61e-f7f5c27398c2': 'content/scorecard-v3/siresort-full.html',
  // FINREIT (Oct 31, 2026): open full report, no paywall.
  '294d918a-a374-4d05-859f-a51cb7b7e864': 'content/scorecard-v3/finreit-full.html',
  // Afirma Builders & Developers (Nov 4, 2026): teaser on its own id, paid full report on its own key.
  '12bfea1c-86a5-4297-8490-121f13545816': 'content/scorecard-v3/afirma-teaser.html',
  '160de311-36cd-4d93-9858-c1afdd0329c0': 'content/scorecard-v3/afirma-full.html',
  // Ensolar USA (Nov 5, 2026): open full report, no paywall.
  '327de5e0-82af-4910-9cc2-c830304d709a': 'content/scorecard-v3/ensolar-full.html',
  // Alyeska Builders (Nov 9, 2026): teaser on its own id, paid full report on its own key.
  '3db4533e-51fa-4690-ace7-5372e52aee07': 'content/scorecard-v3/alyeska-teaser.html',
  '4f764938-13e9-4477-b11d-03257355cfb6': 'content/scorecard-v3/alyeska-full.html',
  // HYPH MIND (Nov 12, 2026): open full report, no paywall.
  'aeb1056f-f6f7-4fd4-8dc2-a92454ced8d2': 'content/scorecard-v3/hyphmind-full.html',
  // Audet & Partners, LLP (Nov 20, 2026): teaser on its own id, paid full report on its own key.
  '5ef190cf-f2b6-4c18-b826-62b517984dab': 'content/scorecard-v3/audet-and-partners-teaser.html',
  '6d50d388-daca-4728-9c19-a670a69e88c7': 'content/scorecard-v3/audet-and-partners-full.html',
  // Mitra Art Cake (Nov 25, 2026): open full report, no paywall.
  'afbb5d0d-1157-4384-aefa-f3c4d85cd571': 'content/scorecard-v3/mitra-art-cake-full.html',
  // No Bullshit Marketing (Dec 4, 2026): teaser on its own id, paid full report on its own key.
  '405d056e-eb55-415a-86e1-1617143336ce': 'content/scorecard-v3/no-bullshit-marketing-teaser.html',
  'ba064331-e1e9-422d-9977-13ae03d6fa0f': 'content/scorecard-v3/no-bullshit-marketing-full.html',
}
