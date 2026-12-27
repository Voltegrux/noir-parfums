import { navigation } from './data'
export function Logo() {
  return (
    <a className="brand" href="#home">
      NOIR<small>Parfums</small>
      <span className="sr">Home</span>
    </a>
  )
}
export function Links() {
  return (
    <>
      {navigation.map((link) => (
        <a key={link} href={'#' + link.toLowerCase()}>
          {link}
        </a>
      ))}
    </>
  )
}
export function Photo({
  file,
  alt = '',
  priority = false,
}: {
  file: string
  alt?: string
  priority?: boolean
}) {
  return (
    <picture>
      <source media="(max-width: 700px)" srcSet={'/' + file + '-sm.webp'} />
      <img
        width={file === 'skin' ? 1122 : file === 'craft' ? 1774 : 1672}
        height={file === 'skin' ? 1402 : file === 'craft' ? 887 : 941}
        src={'/' + file + '.webp'}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
      />
    </picture>
  )
}
