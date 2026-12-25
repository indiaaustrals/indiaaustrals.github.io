import { PageHead, Band, SubNav, H2, Prose, Fold } from "@/components/Shell";
import Carousel from "@/components/Carousel";
import Link from "next/link";
import { asset } from "@/lib/asset";

export const metadata = {
  title: "Delhi",
  description: "The venue, the hotel, the city, getting around and getting to New Delhi for India Australs 2027.",
};

const sections = [
  { id: "about", label: "About Delhi" },
  { id: "venue", label: "The Venue" },
  { id: "stay", label: "Accommodation" },
  { id: "getting-here", label: "Getting Here" },
  { id: "around", label: "Getting Around" },
  { id: "city", label: "The City" },
  { id: "trips", label: "Beyond Delhi" },
];

const places = [
  ["Hauz Khas", "A medieval reservoir, a madrasa and a tomb, next to a deer park and a village full of bars and restaurants. Five minutes from campus by auto, and the usual place to go after rounds.", "hauz-khas", "The Hauz Khas reservoir with the madrasa and tomb behind it"],
  ["Qutub Minar", "The tallest brick minaret in the world, begun in 1193. About fifteen minutes south of campus by road. Go early to beat the heat and the queue.", "qutub-minar", "The Qutub Minar seen from its base"],
  ["Mehrauli Archaeological Park", "Next to the Qutub Minar and far quieter, with tombs, stepwells and a ruined mosque.", "mehrauli", "The steps of Rajon ki Baoli, a stepwell in Mehrauli Archaeological Park"],
  ["Lodhi Gardens", "A ninety-acre park with fifteenth-century tombs, twenty minutes north of campus. The street art in Lodhi Colony is next door.", "lodhi", "People on the lawns by the Bara Gumbad in Lodhi Gardens"],
  ["Humayun's Tomb", "The Mughal garden tomb that inspired the Taj Mahal.", "humayun", "Humayun's Tomb"],
  ["Old Delhi", "Chandni Chowk, the Jama Masjid and the lanes around them. Loud and crowded, with the best street food in the city.", "jama-masjid", "The courtyard and gate of the Jama Masjid"],
  ["Dilli Haat", "An open-air market in INA with crafts and food stalls from across the country.", "dilli-haat", "Lamps and carved screens at a Dilli Haat stall"],
  ["Where to Eat", "Punjabi, Mughlai and South Indian food everywhere, Tibetan in Majnu ka Tilla, Bengali in CR Park. Vegetarian food is easy to find.", "chaat", "A plate of aloo tikki chaat"],
];

const trips = [
  ["Agra", "The Taj Mahal, about two hours by train. An easy day trip.", "agra", "The Taj Mahal in Agra"],
  ["Jaipur", "The 'Pink City', four to five hours by road or rail.", "jaipur", "The Hawa Mahal, the pink palace in Jaipur"],
  ["Chandigarh", "A planned city near the Himalayan foothills, about five hours by road.", "chandigarh", "Boats on Sukhna Lake in Chandigarh"],
  ["Dharamshala and Manali", "Mountain towns, 10 to 12 hours by road or a short flight.", "dharamshala", "Snow-capped mountains behind the cricket stadium in Dharamshala"],
];

/** Photos from Wikimedia Commons, cropped. Their licences ask for the author, the licence and a link. */
const credits = [
  ["Hauz Khas", "Varun Shiv Kapur", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Hauz_Khas_Madrasa_and_tomb_complex_from_across_the_Hauz_Khas_tank_(3546826317).jpg"],
  ["Qutub Minar", "Shikhers", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Qutb_Minar_with_Neem_Tree.jpg"],
  ["Mehrauli", "Slyronit", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Rajon_ki_Baoli,_Mehrauli_Archaeological_Park,_Delhi.jpg"],
  ["Lodhi Gardens", "Slyronit", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Bara_Gumbad,_Lodhi_Gardens,_Delhi.jpg"],
  ["Humayun's Tomb", "VijayRajawat00", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Tomb_Humayun.jpg"],
  ["Jama Masjid", "Jakub Hałun", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:20191203_Jama_Masjid,_Delhi_0707_6468_DxO.jpg"],
  ["Dilli Haat", "Pallav.journo", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Dilli_Haat_Handicrafts_Shop.jpg"],
  ["Chaat", "Ivyselene", "CC BY 4.0", "https://commons.wikimedia.org/wiki/File:Delhi_Classic_-_Aloo_Tikki_Chaat_with_Papdi.jpg"],
  ["Taj Mahal", "Jakub Hałun", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:20191204_Taj_Mahal_Agra_0647_6556.jpg"],
  ["Hawa Mahal, Jaipur", "Chainwit.", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:East_facade_Hawa_Mahal_Jaipur_from_ground_level_(July_2022)_-_img_01.jpg"],
  ["Sukhna Lake, Chandigarh", "Navneet Sharma", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Sukhna_Lake_Chandigarh_Evening.jpg"],
  ["Dharamshala", "Abhishekkanwar618", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:HPCA_Dharamshala.jpg"],
];

/** Words on the cards that open the place in Google Maps, and what to search for. */
const maps: Record<string, string> = {
  "Hauz Khas": "Hauz Khas Fort, New Delhi",
  "Qutub Minar": "Qutub Minar, New Delhi",
  "Mehrauli Archaeological Park": "Mehrauli Archaeological Park, New Delhi",
  "Lodhi Gardens": "Lodhi Garden, New Delhi",
  "Lodhi Colony": "Lodhi Art District, Lodhi Colony, New Delhi",
  "Humayun's Tomb": "Humayun's Tomb, New Delhi",
  "Chandni Chowk": "Chandni Chowk, Delhi",
  "Jama Masjid": "Jama Masjid, Delhi",
  "Old Delhi": "Old Delhi, Delhi",
  "Dilli Haat": "Dilli Haat INA, New Delhi",
  "Majnu ka Tilla": "Majnu ka Tilla, Delhi",
  "CR Park": "Chittaranjan Park, New Delhi",
  "Agra": "Taj Mahal, Agra",
  "Jaipur": "Hawa Mahal, Jaipur",
  "Chandigarh": "Sukhna Lake, Chandigarh",
  "Dharamshala": "Dharamshala, Himachal Pradesh",
  "Manali": "Manali, Himachal Pradesh",
};
const names = new RegExp(`(${Object.keys(maps).join("|")})`);

/** Turns the place names in a line into map links. `skip` is the card's own title, linked once already. */
const withMaps = (text: string, skip = "") =>
  text.split(names).map((t, i) =>
    maps[t] && !skip.includes(t) ? (
      <a key={i} href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(maps[t])}`} target="_blank" rel="noopener noreferrer" title={`${t} on Google Maps`} className="underline decoration-gold decoration-2 underline-offset-4 hover:decoration-navy">{t}</a>
    ) : t,
  );

const Cards = ({ items }: { items: string[][] }) => (
  <ul className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
    {items.map(([h, p, img, alt]) => (
      <li key={h} className="card flex overflow-hidden sm:block">
        {img && <img src={asset(`/img/photos/${img}.webp`)} alt={alt} loading="lazy" className="w-[34%] shrink-0 object-cover sm:aspect-[4/3] sm:w-full" />}
        <div className="min-w-0 flex-1 px-4 py-3 sm:px-5 sm:py-4">
          <h3 className="text-[17.5px] text-navy">{withMaps(h)}</h3>
          <p className="mt-1.5 text-[16px]">{withMaps(p, h)}</p>
        </div>
      </li>
    ))}
  </ul>
);

export default function Delhi() {
  return (
    <>
      <PageHead title="Delhi" lede="All debates are at IIT Delhi in Hauz Khas, in the south of the city. Participants stay at The Grand New Delhi, in Vasant Kunj." image="/img/photos/red-fort.webp" imageAlt="The Red Fort in Delhi under a sunset sky" />
      <SubNav items={sections} />

      <Band id="about" tone="cream">
        <H2>About Delhi</H2>
        <div className="mt-4 grid gap-x-14 gap-y-4 lg:grid-cols-2">
          <p>
            New Delhi brings together centuries of history with the pace of a modern capital. Mughal-era monuments,
            colonial-era buildings and a fast-growing skyline sit side by side, all within the same streets.
          </p>
          <p>
            Having served as the seat of several empires, Delhi has long been a place where politics, philosophy and public
            discourse shaped the course of history. It is a fitting backdrop for a tournament built on the exchange of ideas.
          </p>
        </div>
      </Band>

      <Band id="venue">
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
          <div>
            <H2>IIT Delhi</H2>
            <Prose className="mt-4">
              <p>
                The Indian Institute of Technology, Delhi has a 320-acre campus in Hauz Khas and more than eight thousand
                students. The nearest metro station is IIT Delhi, on the Magenta Line.
              </p>
              <p>
                <strong>Weather:</strong> expect 35 to 40°C and some rain, as the monsoon usually arrives that week. Debate
                rooms are air-conditioned. Bring a water bottle and an umbrella.
              </p>
            </Prose>
          </div>
          <Carousel
            label="Photos of IIT Delhi and its debating society"
            slides={[
              { src: "/img/photos/iitd-main-building-2.webp", alt: "The main building at IIT Delhi", credit: "Azanti, CC BY-SA 4.0", creditUrl: "https://commons.wikimedia.org/wiki/File:Indian_Institute_of_Technology_Delhi.jpg" },
              { src: "/img/photos/iitd-front.webp", alt: "The front of the main building at IIT Delhi, with its name in Hindi and English", credit: "Manishontop02, CC BY-SA 4.0", creditUrl: "https://commons.wikimedia.org/wiki/File:Iit_Delhi_main_photo_location.jpg" },
              { src: "/img/photos/iitd-auditorium.webp", alt: "The auditorium at IIT Delhi" },
              { src: "/img/photos/iitd-lecture-hall.webp", alt: "A lecture theatre at IIT Delhi" },
              { src: "/img/photos/iitd-night.webp", alt: "The main building at IIT Delhi lit up at night", credit: "Codenamebazinga, CC BY-SA 4.0", creditUrl: "https://commons.wikimedia.org/wiki/File:IIT_Delhi_at_Night.jpg" },
              { src: "/img/photos/debsoc-1.webp", alt: "Members of the IIT Delhi Debating Society on stage" },
            ]}
          />
        </div>
      </Band>

      <Band id="stay" tone="cream">
        <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <Carousel
            label="Photos of The Grand New Delhi"
            slides={[
              { src: "/img/photos/grand-exterior-pool.webp", alt: "The Grand New Delhi seen across the pool and gardens", credit: "The Grand New Delhi", creditUrl: "https://www.thegrandnewdelhi.com/" },
              { src: "/img/photos/grand-lobby.webp", alt: "The lobby at The Grand New Delhi", credit: "The Grand New Delhi", creditUrl: "https://www.thegrandnewdelhi.com/" },
              { src: "/img/photos/grand-atrium-2.webp", alt: "The atrium restaurant at The Grand New Delhi, looking out to the garden", credit: "The Grand New Delhi", creditUrl: "https://www.thegrandnewdelhi.com/" },
              { src: "/img/photos/grand-twin-room.webp", alt: "A twin room at The Grand New Delhi", credit: "The Grand New Delhi", creditUrl: "https://www.thegrandnewdelhi.com/" },
              { src: "/img/photos/grand-pool-2.webp", alt: "The pool at The Grand New Delhi from above", credit: "The Grand New Delhi", creditUrl: "https://www.thegrandnewdelhi.com/" },
              { src: "/img/photos/grand-aerial.webp", alt: "The Grand New Delhi and the green around it in Vasant Kunj, from the air", credit: "The Grand New Delhi", creditUrl: "https://www.thegrandnewdelhi.com/" },
            ]}
          />
          <div className="order-first lg:order-none">
            <H2>Accommodation</H2>
            <Prose className="mt-4">
              <p>
                Participants will stay at{" "}
                <a href="https://www.thegrandnewdelhi.com/" target="_blank" rel="noopener noreferrer"><strong>The Grand New Delhi</strong></a>{" "}
                in Vasant Kunj, 20 minutes from both the airport and the debate venue, in twin-sharing rooms.
              </p>
              <p>
                The hotel has a 24/7 cafe, a bar, a 25-metre outdoor pool, a 24/7 fitness centre, a luxury spa and room service.
                It is close to the metro, and ride-hailing cabs arrive within minutes.
              </p>
              <p>The hotel also has an on-call medical officer and can cater to dietary restrictions.</p>
            </Prose>
          </div>
        </div>
      </Band>

      <Band tone="navy">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div id="getting-here">
            <H2>Getting Here</H2>
            <Prose className="mt-4">
              <p>
                Fly into <strong>Indira Gandhi International Airport (DEL)</strong>. Most international flights use Terminal 3.
              </p>
              <p>The Organising Committee will arrange airport pick-up and drop-off.</p>
              <p>Most visitors need a visa for India. Our visa page shows which one, and how to ask us for an invitation letter.</p>
            </Prose>
            <Link href="/visa" prefetch={false} className="btn btn-gold mt-5">Visa Guide</Link>
          </div>
          <div id="around">
            <H2>Getting Around</H2>
            <Prose className="mt-4">
              <p>The metro is fast, cheap and air-conditioned, and reaches most places on this page. You can buy a tourist card at the airport.</p>
              <p>Uber, Ola and Rapido work across the city. You can also hail an auto-rickshaw or rent an electric cycle.</p>
              <p>
                Blinkit, Zepto and Amazon Now deliver groceries, medicines and toiletries, often within 10 to 15 minutes. Zomato and
                Swiggy deliver food from a huge range of restaurants.
              </p>
            </Prose>
          </div>
        </div>
      </Band>

      <Band id="city" tone="cream">
        <H2 sub="Tap a place name to open it on the map.">The City</H2>
        <Cards items={places} />
      </Band>

      <Band id="trips">
        <H2 sub="Places to go before or after the tournament.">Beyond Delhi</H2>
        <Cards items={trips} />
        <div className="mt-6 max-w-[820px]">
          <Fold title="Photo Credits">
            <p>All from Wikimedia Commons, cropped to fit.</p>
            <ul className="mt-2 space-y-1.5 text-[16px]">
              {credits.map(([what, who, licence, url]) => (
                <li key={url}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className="underline decoration-current/40 underline-offset-4">{what}</a>: {who},{" "}
                  <a href={`https://creativecommons.org/licenses/${licence.slice(3).toLowerCase().replace(" ", "/")}/`} target="_blank" rel="noopener noreferrer" className="underline decoration-current/40 underline-offset-4">{licence}</a>
                </li>
              ))}
            </ul>
          </Fold>
        </div>
      </Band>
    </>
  );
}
