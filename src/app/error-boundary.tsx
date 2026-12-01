import { Button, makeStyles, tokens } from '@fluentui/react-components';
import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props { children: ReactNode }
interface State { hasError: boolean }

const useStyles = makeStyles({
  root: { minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '32px', backgroundColor: tokens.colorNeutralBackground1, color: tokens.colorNeutralForeground1 },
  content: { width: 'min(100%, 560px)', display: 'grid', gap: '16px' },
  title: { margin: 0, fontSize: '28px', fontWeight: 600, letterSpacing: '-0.035em' },
  description: { margin: 0, color: tokens.colorNeutralForeground2, lineHeight: 1.6 },
});

function ErrorFallback() {
  const styles = useStyles();
  return <main className={styles.root}><section className={styles.content} aria-labelledby="application-error-title">
    <p className={styles.title} id="application-error-title">Something went wrong</p>
    <p className={styles.description}>The page could not be displayed. Reload the page to try again.</p>
    <div><Button appearance="primary" onClick={() => window.location.reload()}>Reload page</Button></div>
  </section></main>;
}

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };
  static getDerivedStateFromError(): State { return { hasError: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('OURANOS application rendering error', error, info.componentStack);
  }
  render() { return this.state.hasError ? <ErrorFallback /> : this.props.children; }
}
