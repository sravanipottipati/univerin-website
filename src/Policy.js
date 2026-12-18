// Shared look for the policy pages: the site's menu and footer around plain, readable text.
import React from 'react';
import { Foot, Top } from './SiteFrame';
import { Curve } from './Edges';
import './Home.css';

export const Mail = () => <a href="mailto:support@univerin.in">support@univerin.in</a>;

export default function Policy({ title, lead, updated, children }) {
  return (
    <div className="home policy">
      <Top />
      <main>
        <header className="policy-top"><h1>{title}</h1>{lead && <p className="lead">{lead}</p>}{updated && <p>Last updated: {updated}</p>}</header>
        <div className="policy-text"><Curve fill="#fff" />{children}</div>
      </main>
      <Foot />
    </div>
  );
}
