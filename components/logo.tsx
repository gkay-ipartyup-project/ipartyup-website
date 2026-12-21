export function Logo({className = ""}: {className?: string}) {
  return <span dir="ltr" className={"ipu-logo " + className}>
    <img src="/favicon.webp" alt="" width="35" height="38" />
    <span>iParty<b>Up</b></span>
  </span>
}
