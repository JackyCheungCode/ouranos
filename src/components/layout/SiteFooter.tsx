import { Link, Text, makeStyles, tokens } from '@fluentui/react-components';

const footerGroups = [
  {
    title: 'OURANOS',
    links: [
      { label: 'About Ouranos', href: '/about-us/' },
      { label: 'Discover Wheels', href: '/discover/' },
      { label: 'Forged Wheels', href: '/forged-wheels/collection/' },
      { label: 'Cast Wheels', href: '/cast-wheel-collection/' },
    ],
  },
  {
    title: 'Products & Services',
    links: [
      { label: 'Wheel Design Studio', href: '/customize/' },
      { label: 'Wheel Fitment Guide', href: '/fitment-guide/' },
      { label: 'Technical Support', href: '/technical-support/' },
      { label: 'Contact Us', href: '/contact/' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Terms of Use', href: '/terms-of-use/' },
      { label: 'Privacy Policy', href: '/privacy-policy/' },
      { label: 'Cookie Policy', href: '/cookie-policy/' },
      { label: 'Data Privacy Request', href: '/privacy-request/' },
    ],
  },
] as const;

const useStyles = makeStyles({
  root: {
    width: '100%',
    boxSizing: 'border-box',
    paddingTop: 'clamp(40px, 6vw, 80px)',
    paddingBottom: 'clamp(24px, 4vw, 48px)',
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
    backgroundColor: tokens.colorNeutralBackground2,
  },
  inner: {
    width: 'min(calc(100% - clamp(32px, 6vw, 96px)), 1320px)',
    marginInline: 'auto',
  },
  navigation: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    columnGap: 'clamp(24px, 4vw, 56px)',
    rowGap: 'clamp(28px, 4vw, 48px)',
    paddingBottom: 'clamp(20px, 3vw, 32px)',
    '@media (max-width: 767px)': {
      width: 'calc(100% - 32px)',
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
      columnGap: '20px',
      rowGap: '28px',
    },
    '@media (max-width: 420px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
    },
  },
  group: {
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '16px',
  },
  groupTitle: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
  },
  linkList: {
    display: 'grid',
    gap: '12px',
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  link: {
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase300,
    textDecorationLine: 'none',
    ':hover': {
      color: tokens.colorNeutralForeground1,
      textDecorationLine: 'underline',
    },
    ':focus-visible': {
      outline: `2px solid ${tokens.colorStrokeFocus2}`,
      outlineOffset: '3px',
      borderRadius: tokens.borderRadiusSmall,
    },
  },
  bottom: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
    paddingTop: 'clamp(20px, 3vw, 32px)',
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  brand: {
    color: tokens.colorNeutralForeground1,
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    letterSpacing: '0.2em',
    textDecorationLine: 'none',
    ':focus-visible': {
      outline: `2px solid ${tokens.colorStrokeFocus2}`,
      outlineOffset: '3px',
      borderRadius: tokens.borderRadiusSmall,
    },
  },
  copyright: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase100,
  },
});

export function SiteFooter() {
  const styles = useStyles();

  return (
    <footer className={styles.root}>
      <nav className={`${styles.inner} ${styles.navigation}`} aria-label="Footer">
        {footerGroups.map((group) => (
          <section className={styles.group} key={group.title} aria-labelledby={`footer-${group.title}`}>
            <Text id={`footer-${group.title}`} className={styles.groupTitle} as="h2">
              {group.title}
            </Text>
            <ul className={styles.linkList}>
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link className={styles.link} href={link.href}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
      <div className={`${styles.inner} ${styles.bottom}`}>
        <Link className={styles.brand} href="/" aria-label="Ouranos Home">
          OURANOS
        </Link>
        <Text className={styles.copyright}>© 2026 OURANOS. All rights reserved.</Text>
      </div>
    </footer>
  );
}
