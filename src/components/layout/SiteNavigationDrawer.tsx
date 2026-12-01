import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  Badge,
  Button,
  OverlayDrawer,
  DrawerBody,
  DrawerHeader,
  DrawerHeaderTitle,
  makeStyles,
  tokens,
} from '@fluentui/react-components';
import { Dismiss24Regular } from '@fluentui/react-icons';

type NavigationCard = {
  label: string;
  href: string;
  image: string;
  category?: string;
  badge?: string;
};

type NavigationGroup = {
  title: string;
  cards: NavigationCard[];
};

type NavigationSection = {
  id: string;
  title: string;
  groups: NavigationGroup[];
};

const sections: NavigationSection[] = [
  {
    id: 'forged-collection',
    title: 'Forged Collection',
    groups: [{ title: '', cards: [
      { label: 'By Application', href: '/forged-wheels/by-application/', category: 'APPLICATION', image: 'https://d1uzk9o9cg136f.cloudfront.net/f/16783631/rc/2025/04/01/782bff872fb02966d3618cc0e0d8077c2bfa140c.jpg' },
      { label: 'By Construction', href: '/forged-wheels/by-construction/', category: 'CONSTRUCTION', image: 'https://d1uzk9o9cg136f.cloudfront.net/f/16783631/rc/2025/10/07/6219e1638b6b0bc8823844097afcf84d84682648.jpg' },
      { label: 'By Style', href: '/forged-wheels/by-style/', category: 'STYLE', image: 'https://bbs-japan.co.jp/wp-content/uploads/2026/11/050622-04.jpg' },
    ] }],
  },
  {
    id: 'ouranos-wheels',
    title: 'Ouranos Wheels',
    groups: [{ title: '', cards: [
      { label: 'Cast Collection', href: '/cast-wheel-collection/', category: 'CAST', image: 'https://bbs-japan.co.jp/en/wp-content/uploads/sites/2/2016/10/newRZ-D.jpg' },
      { label: 'Discover Wheels', href: '/discover/', category: 'DISCOVER', image: 'https://bbs-japan.co.jp/en/wp-content/uploads/sites/2/2016/10/newRI-D.jpg' },
      { label: 'Find Your Wheels', href: '/cast-wheel-collection/#catalogue', category: 'FITMENT', image: 'https://bbs-japan.co.jp/en/wp-content/uploads/sites/2/2017/07/newFI-R.jpg' },
      { label: 'Wheel Fitment Guide', href: '/fitment-guide/', category: 'FITMENT', image: 'https://images.unsplash.com/photo-1613214150384-0f1b9d2a8f8d?auto=format&fit=crop&w=1000&q=85' },
    ] }],
  },
  {
    id: 'ouranos-recommendations',
    title: 'Ouranos Recommendations',
    groups: [
      { title: 'European Performance', cards: [
        { label: 'BMW M Series', href: '/wheel-trends/', category: 'BMW M SERIES', image: 'https://mediapool.bmwgroup.com/download/edown/pressclub/publicq?actEvent=scaleBig&attachment=1&dokNo=P90551010&quality=90&square=0' },
        { label: 'Porsche 911', href: '/wheel-trends/porsche-911/', category: 'PORSCHE', image: 'https://newsroom.porsche.com/.imaging/mte/porsche-templating-theme/teaser_720x406x2/dam/US-local/Vehicles/911/992-II/Carrera/Slate-Grey-Neo-911-Carrera/Exterior-911-Carrera/SLATE_GREY_NEO_911_CARRERA_024_A1_09359.jpg/jcr%3Acontent/SLATE_GREY_NEO_911_CARRERA_024_A1_09359.jpg' },
        { label: 'Mercedes-AMG', href: '/wheel-trends/mercedes-amg/', category: 'MERCEDES', image: 'https://images.ctfassets.net/uaddx06iwzdz/3IIDfo9yHl6FMK5U0l5h1O/29b3a8193353133a02b2d16c69cf56b5/AS24-mercedes_01.jpg' },
        { label: 'Audi RS', href: '/wheel-trends/audi-rs/', category: 'AUDI', image: 'https://uploads.audi.com/system/production/media/129798/images/048b7f33456e0446afe916908646ba52468e587c/A260523_web_2880.jpg?1773413816=' },
      ] },
      { title: 'American Performance', cards: [
        { label: 'Ford Mustang', href: '/wheel-trends/ford-mustang/', category: 'FORD', image: 'https://kolesa-uploads.ru/-/f6e1137d-69f7-45be-aea7-a3d7d885804a/mustang-dark-horse-05.jpg' },
        { label: 'Chevrolet Corvette', href: '/wheel-trends/chevrolet-corvette/', category: 'CHEVROLET', image: 'https://images.pistonheads.com/nimg/46298/blobid5.jpg' },
      ] },
      { title: 'Japanese Performance', cards: [
        { label: 'Toyota GR Supra', href: '/wheel-trends/toyota-gr-supra/', category: 'TOYOTA', image: 'https://toyotacanada.scene7.com/is/image/toyotacanada/2023_Supra_MT_3.0_MatteWhite_002' },
      ] },
      { title: 'Performance SUV & EV', cards: [
        { label: 'Porsche Cayenne / Macan', href: '/wheel-trends/porsche-cayenne-macan/', category: 'PORSCHE', image: 'https://newsroom.porsche.com/.imaging/mte/porsche-templating-theme/teaser_720x406x2/dam/pnr/2023/Products/The-new-Cayenne/Cayenne-Turbo-GT/Cayenne_GT_exterior_3_4_Front_Kopie_1.jpg/jcr%3Acontent/Cayenne_GT_exterior_3_4_Front_Kopie_1.jpg' },
        { label: 'Tesla Model 3 / Model Y', href: '/wheel-trends/tesla-model-3-model-y/', category: 'TESLA', image: 'https://i0.wp.com/driveteslacanada.ca/wp-content/uploads/2021/04/Model3ModelY.jpeg?resize=998%2C600&ssl=1' },
        { label: 'BMW X5 / X6 M', href: '/wheel-trends/bmw-x5-x6-m/', category: 'BMW M', image: 'https://s1.paultan.org/image/2019/10/F95-BMW-X5-M-Competition-and-F96-BMW-X6-M-Competition-1.jpg' },
      ] },
    ],
  },
  {
    id: 'engineering-tools',
    title: 'Engineering Tools',
    groups: [
      { title: 'Design & Visualization', cards: [
        { label: 'Wheel Design Studio', href: '/customize/', category: 'DESIGN STUDIO', badge: 'BETA', image: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1000&q=85' },
      ] },
      { title: 'Vehicle & Wheel Selection', cards: [
        { label: 'Vehicle Fitment Finder', href: '/vehicle-fitment-finder/', category: 'VEHICLE FITMENT', image: 'https://images.unsplash.com/photo-1654832172411-3ef359b2c108?auto=format&fit=crop&w=1000&q=85' },
        { label: 'Wheel Comparison', href: '/engineering-tools/#wheel-comparison', category: 'COMPARE', image: 'https://images.unsplash.com/photo-1670443987416-d372e177691c?auto=format&fit=crop&w=1000&q=85' },
        { label: 'PCD & Center Bore Finder', href: '/engineering-tools/#pcd-center-bore', category: 'PCD / CENTER BORE', image: 'https://jr-wheels.com/zdjecia/2025/02/20/902/11/Q24034.jpg' },
      ] },
      { title: 'Engineering Calculators', cards: [
        { label: 'Offset Calculator', href: '/engineering-tools/#offset-calculator', category: 'ET / CLEARANCE', image: 'https://www.koya.com.au/media/imagegallery/album/k/f/kf144-satin-black-koya-wheels--7.jpg' },
        { label: 'Wheel Size Calculator', href: '/engineering-tools/#wheel-size-calculator', category: 'DIMENSIONS', image: 'https://artkawheels.com.au/cdn/shop/files/ART00771.jpg?v=1745903083' },
        { label: 'Tire Size Calculator', href: '/engineering-tools/#tire-size-calculator', category: 'TIRE DIMENSIONS', image: 'https://boodmo.com/media/images/articles/f10139a.jpg' },
      ] },
      { title: 'Clearance & Load', cards: [
        { label: 'Brake Clearance Checker', href: '/engineering-tools/#brake-clearance-checker', category: 'BRAKE CLEARANCE', image: 'https://revivalsportscars.com/wp-content/uploads/2012/05/McLaren-MP4-12C-2012-orange-front-wheel-and-brake-caliper-detail.jpg' },
        { label: 'Load Rating Reference', href: '/engineering-tools/#load-rating-reference', category: 'LOAD RATING', image: 'https://cdn.shopify.com/s/files/1/0448/1407/4011/files/V903_Gloss_Dark_Anthracite_10_2000x.jpg?v=1740164364' },
      ] },
    ],
  },
  {
    id: 'about-ouranos',
    title: 'About Ouranos',
    groups: [{ title: '', cards: [
      { label: 'Our Story', href: '/about-us/#our-story', category: 'OUR IDENTITY', image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1000&q=85' },
      { label: 'Engineering Philosophy', href: '/about-us/#engineering-philosophy', category: 'OUR APPROACH', image: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=1000&q=85' },
      { label: 'Our Products', href: '/about-us/#our-products', category: 'OUR RANGE', image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=85' },
      { label: 'Quality & Standards', href: '/about-us/#quality-standards', category: 'OUR COMMITMENT', image: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1000&q=85' },
      { label: 'News & Updates', href: '/news-updates/', category: 'LATEST NEWS', image: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1000&q=85' },
      { label: 'Contact Us', href: '/contact/', category: 'GET IN TOUCH', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=85' },
    ] }],
  },
];

const useStyles = makeStyles({
  drawer: { width: 'min(100vw, 560px)', maxWidth: '100vw', backgroundColor: '#f0f0f2' },
  body: { padding: '8px 20px 28px', backgroundColor: '#f0f0f2' },
  section: { borderBottom: `1px solid ${tokens.colorNeutralStroke2}` },
  header: { fontSize: tokens.fontSizeBase400, fontWeight: tokens.fontWeightSemibold, minHeight: '58px' },
  groupTitle: { margin: '18px 0 8px', color: tokens.colorNeutralForeground3, fontSize: tokens.fontSizeBase200, fontWeight: tokens.fontWeightSemibold, letterSpacing: '0.06em', textTransform: 'uppercase' },
  grid: { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '14px', padding: '8px 0 18px' },
  card: { position: 'relative', display: 'block', minHeight: '190px', aspectRatio: '1.78 / 1', overflow: 'hidden', borderRadius: '20px', backgroundColor: tokens.colorNeutralBackground3, color: tokens.colorNeutralForeground1, textDecorationLine: 'none', isolation: 'isolate', ':focus-visible': { outline: `2px solid ${tokens.colorStrokeFocus2}`, outlineOffset: '3px' }, ':hover img': { transform: 'scale(1.035)' } },
  image: { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', transitionProperty: 'transform', transitionDuration: '400ms', transitionTimingFunction: 'cubic-bezier(.2,.7,.2,1)' },
  cardTitle: { position: 'absolute', top: '20px', left: '20px', right: '20px', zIndex: 1, fontSize: 'clamp(16px, 4vw, 22px)', lineHeight: 1.25, fontWeight: tokens.fontWeightMedium, letterSpacing: '-0.02em', color: '#171717', textShadow: '0 1px 8px rgba(255,255,255,.4)' },
  category: { position: 'absolute', bottom: '16px', left: '18px', zIndex: 1, padding: '5px 12px', borderRadius: tokens.borderRadiusCircular, backgroundColor: '#fff', color: '#171717', fontSize: tokens.fontSizeBase200, fontWeight: tokens.fontWeightMedium },
  badge: { position: 'absolute', top: '16px', right: '16px', zIndex: 2 },
  utilities: { display: 'grid', gap: '10px', paddingTop: '20px', marginTop: '12px', borderTop: `1px solid ${tokens.colorNeutralStroke2}` },
  utilityLink: { display: 'block', padding: '16px 18px', borderRadius: tokens.borderRadiusMedium, backgroundColor: tokens.colorNeutralBackground1, color: tokens.colorNeutralForeground1, textDecorationLine: 'none', fontWeight: tokens.fontWeightMedium, ':focus-visible': { outline: `2px solid ${tokens.colorStrokeFocus2}`, outlineOffset: '2px' } },
});

export interface SiteNavigationDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SiteNavigationDrawer({ open, onOpenChange }: SiteNavigationDrawerProps) {
  const styles = useStyles();
  return (
    <OverlayDrawer
      open={open}
      onOpenChange={(_, data) => onOpenChange(data.open)}
      position="start"
      size="large"
      modalType="modal"
      className={styles.drawer}
    >
      <DrawerHeader>
        <DrawerHeaderTitle
          action={<Button appearance="subtle" aria-label="Close navigation" icon={<Dismiss24Regular />} onClick={() => onOpenChange(false)} />}
        >
          OURANOS
        </DrawerHeaderTitle>
      </DrawerHeader>
      <DrawerBody className={styles.body}>
        <Accordion collapsible multiple={false} defaultOpenItems={[]}>
          {sections.map((section) => (
            <AccordionItem key={section.id} value={section.id} className={styles.section}>
              <AccordionHeader className={styles.header}>{section.title}</AccordionHeader>
              <AccordionPanel>
                {section.groups.map((group) => (
                  <section key={group.title || section.id}>
                    {group.title && <div className={styles.groupTitle}>{group.title}</div>}
                    <div className={styles.grid}>
                      {group.cards.map((card) => (
                        <a className={styles.card} href={card.href} key={card.href}>
                          <img className={styles.image} src={card.image} alt="" loading="lazy" />
                          <span className={styles.cardTitle}>{card.label}</span>
                          {card.category && <span className={styles.category}>{card.category}</span>}
                          {card.badge && <Badge className={styles.badge} appearance="filled" color="informative">{card.badge}</Badge>}
                        </a>
                      ))}
                    </div>
                  </section>
                ))}
              </AccordionPanel>
            </AccordionItem>
          ))}
        </Accordion>
        <nav className={styles.utilities} aria-label="Personal navigation">
          <a className={styles.utilityLink} href="/my-garage/" aria-label="Open My Vehicles">My Vehicles</a>
          <a className={styles.utilityLink} href="/account/" aria-label="Sign in or create an OURANOS account">Sign in / My Account</a>
        </nav>
      </DrawerBody>
    </OverlayDrawer>
  );
}
