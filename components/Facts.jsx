/** Facts for search engines (schema.org). Shows nothing on the page. */
export default function Facts({ of }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(of).replace(/</g, "\\u003c") }} />;
}
