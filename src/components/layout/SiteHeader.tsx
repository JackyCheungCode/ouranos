import { Button, makeStyles } from '@fluentui/react-components';
import { useState } from 'react';
import { SiteNavigationDrawer } from './SiteNavigationDrawer';

const useStyles = makeStyles({
  header: {
    position: 'absolute',
    zIndex: 1000,
    isolation: 'isolate',
    insetInline: 0,
    top: 0,
    color: '#fff',
    backgroundImage: 'linear-gradient(180deg, rgb(0 0 0 / 48%) 0%, rgb(0 0 0 / 24%) 52%, transparent 100%)',
  },
  inner: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0,1fr) auto minmax(0,1fr)',
    alignItems: 'center',
    gap: '16px',
    width: 'min(calc(100% - clamp(32px, 6vw, 96px)), 1440px)',
    minHeight: '80px',
    marginInline: 'auto',
  },
  actions: { display: 'flex', alignItems: 'center', gap: '4px', minWidth: 0 },
  right: { justifyContent: 'flex-end' },
  action: {
    color: '#fff',
    minWidth: '44px',
    ':hover': { color: '#fff', backgroundColor: 'rgba(255,255,255,.14)' },
    ':focus-visible': { outline: '2px solid #fff', outlineOffset: '2px' },
  },
  brand: {
    display: 'block',
    width: 'clamp(124px, 12vw, 168px)',
    '@media (max-width: 600px)': { width: 'clamp(108px, 30vw, 132px)' },
    color: 'inherit',
    textDecorationLine: 'none',
    ':focus-visible': { outline: '2px solid #fff', outlineOffset: '4px' },
  },
  brandSvg: { display: 'block', width: '100%', height: 'auto', overflow: 'visible' },
});

export function SiteHeader() {
  const styles = useStyles();
  const [navigationOpen, setNavigationOpen] = useState(false);

  const openNavigation = () => {
    window.dispatchEvent(new CustomEvent('ouranos:ai-close'));
    setNavigationOpen(true);
  };

  return (
    <>
      <header className={styles.header} aria-label="OURANOS site header">
        <div className={styles.inner}>
          <div className={styles.actions}>
            <Button
              id="nav-button"
              className={styles.action}
              appearance="subtle"
              size="large"
              aria-haspopup="dialog"
              aria-expanded={navigationOpen}
              onClick={openNavigation}
            >
              Menu
            </Button>
          </div>
          <a className={styles.brand} href="/" aria-label="Ouranos Home">
            <svg className={styles.brandSvg} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 210" role="img" aria-labelledby="ouranos-react-brand-title">
              <title id="ouranos-react-brand-title">Ouranos</title>
              <style>{`@import url('https://fonts.googleapis.com/css2?family=Mrs+Saint+Delafield&display=swap');`}</style>
              <text x="280" y="140" textAnchor="middle" fontFamily="'Mrs Saint Delafield', 'Brush Script MT', cursive" fontSize="150" fill="currentColor">Ouranos</text>
            </svg>
          </a>
          <div className={`${styles.actions} ${styles.right}`}>
            <Button id="ouranos-ai-open" className={styles.action} appearance="subtle" size="large" aria-label="OURANOS AI Assistant">
              AI
            </Button>
            <Button id="ouranos-account" className={styles.action} appearance="subtle" size="large" aria-label="Account" onClick={() => { window.location.href = '/account/'; }}>
              Account
            </Button>
          </div>
        </div>
      </header>
      <SiteNavigationDrawer open={navigationOpen} onOpenChange={setNavigationOpen} />
    </>
  );
}
