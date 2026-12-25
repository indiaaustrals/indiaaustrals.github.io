/**
 * Press coverage of India Australs 2027, newest first. Add one line per
 * article and the "In the Media" section on The Tournament picks it up; nothing else to change.
 */
export type Coverage = {
  outlet: string;
  headline: string;
  url: string;
  /** As printed, e.g. "October 14, 2026". Leave out if the post shows none. */
  date?: string;
  /** The outlet's logo in public/img/media/, without the extension. */
  logo?: string;
  /** Or a wide picture from the article, which fills the top of the card. */
  photo?: string;
  /** For a logo with white lettering. */
  dark?: boolean;
};

export const coverage: Coverage[] = [
  {
    outlet: "Dinamalar",
    logo: "dinamalar",
    headline: "India to host Australs 2027 university debating championship in New Delhi",
    url: "https://www.dinamalar.com/news/kalvimalar-news-en/india-to-host-australs-2027-university-debating-championship-in-new-delhi/61766",
    date: "September 22, 2026",
  },
  {
    outlet: "Guwahati Plus",
    logo: "guwahati",
    dark: true,
    headline: "India to Host Australs 2027 University Debating Championship",
    url: "https://www.guwahatiplus.com/buzz/india-to-host-australs-2027-university-debating-championship",
    date: "September 22, 2026",
  },
  {
    outlet: "Passionate in Marketing",
    logo: "pim",
    headline: "India to Host Australs 2027 at IIT Delhi",
    url: "https://www.passionateinmarketing.com/india-to-host-australs-2027-bringing-asia-pacifics-leading-university-debating-championship-to-new-delhi/",
    date: "September 22, 2026",
  },
  {
    outlet: "Business News This Week",
    logo: "bntw",
    headline: "India to Host Australs 2027, Bringing Asia-Pacific's Leading University Debating Championship to New Delhi",
    url: "https://businessnewsthisweek.com/news/india-to-host-australs-2027-bringing-asia-pacifics-leading-university-debating-championship-to-new-delhi/",
    date: "September 22, 2026",
  },
  {
    outlet: "Meditation Affinity",
    logo: "meditation",
    headline: "India to Host Australs 2027, Bringing Asia-Pacific's Leading University Debating Championship to New Delhi",
    url: "https://meditationaffinity.com/news/india-to-host-australs-2027-bringing-asia-pacifics-leading-university-debating-championship-to-new-delhi/",
    date: "September 22, 2026",
  },
  {
    outlet: "News Desk Report",
    photo: "newsdesk",
    headline: "India to Host Australs 2027 University Debating Championship",
    url: "https://newsdeskreport.com/india-to-host-australs-2027-university-debating-championship/",
    date: "September 22, 2026",
  },
];
