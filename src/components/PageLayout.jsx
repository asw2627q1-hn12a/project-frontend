export default function PageLayout({ title, description, children }) {
  return (
    <>
      <header className="page-heading">
        <h1 className="page-title">{title}</h1>
        {description && <p className="page-description">{description}</p>}
      </header>
      {children}
    </>
  )
}
