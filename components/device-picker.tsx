"use client"

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react"
import { Check, ChevronDown, Globe, Monitor, Smartphone, Terminal } from "lucide-react"
import { useLanguage } from "@/lib/language-context"
import styles from "./guides.module.css"

const devices = [
  { id: "android", name: "Android", icon: Smartphone, supported: true },
  { id: "windows", name: "Windows", icon: Monitor, supported: true },
  { id: "macos", name: "macOS", icon: Monitor, supported: true },
  { id: "ios", name: "iPhone / iPad", icon: Smartphone, supported: false },
  { id: "linux", name: "Linux", icon: Terminal, supported: false },
  { id: "web", name: "Browser only", icon: Globe, supported: false },
] as const

export type Device = typeof devices[number]["id"]

export function hasApp(id: Device) {
  return devices.some(device => device.id === id && device.supported)
}

interface PickerProps {
  label: string
  value: Device
  onChange: (value: Device) => void
}

export function DevicePicker({ label, value, onChange }: PickerProps) {
  const { isArabic: ar } = useLanguage()
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLUListElement>(null)
  const selected = devices.findIndex(d => d.id === value)
  const [active, setActive] = useState<number | null>(null)
  const [above, setAbove] = useState(false)
  const open = active !== null
  const name = (i: number) => devices[i].id === "web" && ar ? "متصفح فقط" : devices[i].name
  const Icon = devices[selected].icon

  useEffect(() => {
    if (!open) return
    function position() {
      const rect = trigger.current?.getBoundingClientRect()
      if (!rect) return
      const below = window.innerHeight - rect.bottom
      const flip = below < 310 && rect.top > below
      setAbove(flip)
      if (menu.current) menu.current.style.maxHeight = Math.max(100, (flip ? rect.top : below) - 18) + "px"
    }
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !trigger.current?.parentElement?.contains(event.target)) setActive(null)
    }
    position()
    window.addEventListener("scroll", position, true)
    window.addEventListener("resize", position)
    document.addEventListener("pointerdown", outside)
    return () => {
      window.removeEventListener("scroll", position, true)
      window.removeEventListener("resize", position)
      document.removeEventListener("pointerdown", outside)
    }
  }, [open])

  useEffect(() => {
    if (active === null || !menu.current) return
    const list = menu.current
    const row = list.children[active] as HTMLElement
    if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop
    else if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight
  }, [active, above])

  function choose(i: number) {
    onChange(devices[i].id)
    setActive(null)
    trigger.current?.focus({ preventScroll: true })
  }

  function keyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const last = devices.length - 1
    switch (event.key) {
      case "Escape":
        if (!open) return
        setActive(null)
        break
      case "ArrowUp": setActive(active === null ? selected : Math.max(0, active - 1)); break
      case "ArrowDown": setActive(active === null ? selected : Math.min(last, active + 1)); break
      case "Home": setActive(0); break
      case "End": setActive(last); break
      case "Enter":
      case " ":
        if (active === null) setActive(selected)
        else choose(active)
        break
      case "Tab":
        setActive(null)
        return
      default: {
        if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return
        const index = devices.findIndex((_, i) => name(i).toLowerCase().startsWith(event.key.toLowerCase()))
        if (index < 0) return
        setActive(index)
      }
    }
    event.preventDefault()
  }

  return <div className={styles.device}>
    <label id={id + "-label"} htmlFor={id}>{label}</label>
    <button type="button" role="combobox" id={id} ref={trigger}
      aria-expanded={open} aria-controls={id + "-menu"} aria-labelledby={id + "-label"}
      aria-activedescendant={open ? id + "-" + active : undefined}
      onBlur={() => setActive(null)} onKeyDown={keyDown}
      onClick={event => {
        event.currentTarget.focus({ preventScroll: true })
        setActive(open ? null : selected)
      }}>
      <Icon size={18} aria-hidden="true"/><bdi>{name(selected)}</bdi>
      <ChevronDown aria-hidden="true" size={17}/>
    </button>
    <ul hidden={!open} id={id + "-menu"} ref={menu} role="listbox"
      aria-labelledby={id + "-label"} data-above={above}
      onMouseDown={event => event.preventDefault()}>
      {devices.map(({ id: device, icon: Glyph }, index) =>
        <li key={device} id={id + "-" + index} role="option" aria-selected={device === value}
          data-active={index === active} onClick={() => choose(index)}>
          <Glyph size={17} aria-hidden="true"/><bdi>{name(index)}</bdi>
          {device === value && <Check size={17} aria-hidden="true"/>}
        </li>)}
    </ul>
  </div>
}
