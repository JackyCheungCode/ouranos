import { useState, type FormEvent } from 'react';
import {
  Button, Checkbox, Field, Input, Link, MessageBar, MessageBarBody,
  Select, Text, Textarea,
} from '@fluentui/react-components';

type RequestStatus = { kind: 'idle' | 'pending' | 'success' | 'error'; message: string };

export function PrivacyRequestPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('');
  const [requestType, setRequestType] = useState('');
  const [details, setDetails] = useState('');
  const [acknowledgement, setAcknowledgement] = useState(false);
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<RequestStatus>({ kind: 'idle', message: '' });

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.kind === 'pending') return;
    if (website) {
      setStatus({ kind: 'error', message: 'Your request could not be submitted.' });
      return;
    }
    setStatus({ kind: 'pending', message: 'Submitting your request…' });
    try {
      const response = await fetch('/api/privacy-requests', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          email,
          country,
          request_type: requestType,
          details,
          acknowledgement: acknowledgement ? 'yes' : '',
          website,
        }),
      });
      const result = await response.json() as { reference?: string; message?: string };
      if (!response.ok) throw new Error(result.message || 'The request could not be submitted.');
      setStatus({
        kind: 'success',
        message: `Your request has been received. Reference: ${result.reference || 'PR-RECEIVED'}. Our privacy contact will review it and may contact you to verify your identity.`,
      });
      setFullName('');
      setEmail('');
      setCountry('');
      setRequestType('');
      setDetails('');
      setAcknowledgement(false);
    } catch (error) {
      setStatus({
        kind: 'error',
        message: error instanceof Error ? error.message : 'The request could not be submitted. Please email xg.y@outlook.com.',
      });
    }
  }

  return <main className="legal-shell">
    <header className="legal-hero"><div className="legal-hero__inner">
      <Text className="legal-eyebrow">OURANOS / PRIVACY CENTRE</Text>
      <h1>Your data. Your rights.</h1>
      <Text className="legal-hero__description" size={400}>Use this form to ask about personal information associated with your use of OURANOS services.</Text>
    </div></header>
    <div className="legal-content">
      <nav className="legal-toc" aria-label="Privacy request information">
        <Text size={200} weight="semibold">REQUEST PROCESS</Text>
        <a href="#submit">1. Submit a request</a><a href="#verification">2. Identity verification</a>
        <a href="#response">3. Review and response</a><a href="#contact">4. Alternative contact</a>
      </nav>
      <article className="legal-article">
        <section className="legal-section" id="submit">
          <h2>1. Submit a privacy request</h2>
          <p>Choose the type of request that best describes what you need. Provide enough information for us to locate the relevant records. Do not include passwords, payment details or government identification numbers in this form.</p>
          <form className="privacy-form" onSubmit={submitRequest}>
            <div className="privacy-form__grid">
              <Field label="Full name" required><Input autoComplete="name" maxLength={120} value={fullName} onChange={(_,data)=>setFullName(data.value)} required /></Field>
              <Field label="Email address" required><Input type="email" autoComplete="email" maxLength={254} value={email} onChange={(_,data)=>setEmail(data.value)} required /></Field>
              <Field label="Country or region"><Input autoComplete="country-name" maxLength={100} placeholder="Where you are located" value={country} onChange={(_,data)=>setCountry(data.value)} /></Field>
              <Field label="Request type" required>
                <Select value={requestType} onChange={(_,data)=>setRequestType(data.value)} required>
                  <option value="">Select a request</option>
                  <option value="access">Access my personal information</option>
                  <option value="correction">Correct inaccurate information</option>
                  <option value="deletion">Delete my personal information</option>
                  <option value="restriction">Restrict or object to processing</option>
                  <option value="portability">Request a copy / portability</option>
                  <option value="withdrawal">Withdraw consent</option>
                  <option value="other">Other privacy question</option>
                </Select>
              </Field>
            </div>
            <Field label="Details of your request" required>
              <Textarea resize="vertical" rows={6} maxLength={3000} value={details} onChange={(_,data)=>setDetails(data.value)} placeholder="Tell us which service or enquiry this relates to and what action you are requesting." required />
            </Field>
            <div className="privacy-honeypot" aria-hidden="true">
              <label htmlFor="privacy-website">Leave this field empty</label>
              <input id="privacy-website" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={event=>setWebsite(event.target.value)} />
            </div>
            <Checkbox checked={acknowledgement} onChange={(_,data)=>setAcknowledgement(Boolean(data.checked))} required label="I confirm that the information provided is accurate and understand that OURANOS may contact me to verify my identity and clarify this request." />
            <div className="legal-actions"><Button type="submit" appearance="primary" disabled={status.kind==='pending'}>{status.kind==='pending'?'Submitting…':'Submit request'}</Button></div>
            {status.kind !== 'idle' && <MessageBar intent={status.kind==='success'?'success':status.kind==='error'?'error':'info'}><MessageBarBody>{status.message}</MessageBarBody></MessageBar>}
          </form>
        </section>
        <section className="legal-section" id="verification"><h2>2. Identity verification</h2><p>We may ask for additional information reasonably necessary to verify that you are the person concerned or an authorised representative. We will avoid requesting more information than is reasonably needed. Do not send identity documents unless our privacy contact specifically requests a secure method.</p></section>
        <section className="legal-section" id="response"><h2>3. Review and response</h2><p>We will review the request and respond within the timeframe required by applicable law. A request may be limited or declined where a lawful exception applies, where we cannot verify the requester or where the information cannot reasonably be linked to the details provided. Submitting this form does not automatically delete records or change a live account or enquiry.</p></section>
        <section className="legal-section" id="contact"><h2>4. Alternative contact</h2><p>You may also email <Link href="mailto:xg.y@outlook.com">xg.y@outlook.com</Link> with the subject “Privacy Request”. See our <Link href="/privacy-policy/">Privacy Policy</Link> for more information about how personal information is handled.</p></section>
      </article>
    </div>
  </main>;
}
