import { useRef, useState, type FormEvent } from 'react'
import { Icon } from '../components/Icon'
import { Stack } from '../components/Stack'
import { img, mustPiece } from '../data/pieces'
import { useDraft } from '../lib/draft'
import { naira } from '../lib/money'
import { go } from '../lib/route'
import { ZONES, cleanPhone, countOf, deliveryFee, goodsTotal, layersOf, linePrice, readyIn, shop, useShop } from '../lib/shop'
import '../styles/checkout.css'

type Bad = Partial<Record<'name' | 'phone' | 'address', string>>
export default function Checkout() {
  const lines = useShop((s) => s.lines); const [zone, setZone] = useDraft<string>('zone', ZONES[0]!.id, (v) => ZONES.some((x) => x.id === v)); const [name, setName] = useDraft('name', ''); const [phone, setPhone] = useDraft('phone', ''); const [address, setAddress] = useDraft('address', ''); const [pay, setPay] = useDraft<'door' | 'transfer'>('pay', 'door', (v) => v === 'door' || v === 'transfer'); const [bad, setBad] = useState<Bad>({}); const form = useRef<HTMLFormElement>(null)
  const goods = goodsTotal(lines); const fee = deliveryFee(goods, zone); const days = readyIn(lines); const z = ZONES.find((x) => x.id === zone)!
  const send = (e: FormEvent) => {
    e.preventDefault(); const clean = cleanPhone(phone); const b: Bad = {}
    if (name.trim().length < 2) b.name = 'Who should the rider ask for?'; if (!clean) b.phone = 'Use a Nigerian mobile number, like 0803 123 4567.'; if (address.trim().length < 8) b.address = 'Add the street and a landmark.'
    setBad(b); const first = (['name', 'phone', 'address'] as const).find((k) => b[k]); if (first) { form.current?.querySelector<HTMLElement>(`[name=${first}]`)?.focus(); return }
    shop.place({ zone, name: name.trim(), phone: clean!, address: address.trim(), pay }); go('#order')
  }
  if (!lines.length) return <div className="co co--none"><div><Stack dyes={[]} /><h1 className="h-l">There is nothing to check out yet</h1><p className="lead">Put something in the hand first.</p><a href="#shop" className="btn">See all clothes<span className="disc"><Icon name="ne" size={19} w={2.2} /></span></a></div></div>
  const field = (k: 'name' | 'phone' | 'address') => ({ name: k, 'aria-invalid': !!bad[k], ...(bad[k] ? { 'aria-describedby': `co-${k}` } : {}) })
  return (
    <div className="co">
      <form ref={form} className="co__in" onSubmit={send} noValidate>
        <div className="co__form">
          <h1 className="h-xl">Where is it going?</h1>
          <fieldset><legend className="sr">Delivery area</legend><div className="co__zones">{ZONES.map((x) => <label key={x.id}><input type="radio" name="zone" value={x.id} checked={zone === x.id} onChange={() => setZone(x.id)} /><span><b>{x.name}</b><em>{x.days}</em></span><i className="num">{deliveryFee(goods, x.id) ? naira(x.fee) : 'Free'}</i></label>)}</div></fieldset>
          <fieldset className="co__who"><legend>Who is it for?</legend>
            <label>Name<input {...field('name')} value={name} autoComplete="name" onChange={(e) => setName(e.target.value)} />{bad.name && <small id="co-name">{bad.name}</small>}</label>
            <label>Phone<input {...field('phone')} value={phone} type="tel" inputMode="tel" autoComplete="tel" placeholder="0803 123 4567" onChange={(e) => setPhone(e.target.value)} />{bad.phone && <small id="co-phone">{bad.phone}</small>}</label>
            <label className="co__wide">Address and landmark<textarea {...field('address')} value={address} rows={3} autoComplete="street-address" onChange={(e) => setAddress(e.target.value)} />{bad.address && <small id="co-address">{bad.address}</small>}</label>
          </fieldset>
          <fieldset><legend>How will you pay?</legend><div className="co__pay">
            <label><input type="radio" name="pay" checked={pay === 'door'} onChange={() => setPay('door')} /><span><b>At the door</b><em>Cash or card, when the rider arrives</em></span></label>
            <label><input type="radio" name="pay" checked={pay === 'transfer'} onChange={() => setPay('transfer')} /><span><b>Bank transfer</b><em>We send the account number with your order</em></span></label>
          </div></fieldset>
        </div>
        <aside className="co__side" aria-label="Your order">
          <div className="co__hand"><Stack dyes={layersOf(lines)} /></div>
          <div className="co__bill">
            <h2>{countOf(lines)} {countOf(lines) === 1 ? 'piece' : 'pieces'}, ready in {days} days</h2>
            <ul>{lines.map((l) => { const p = mustPiece(l.id); return <li key={l.key}><img src={img(`thumb/${p.pics[0]}`)} alt="" width={300} height={375} style={{ background: l.custom?.dye ?? p.ground }} /><span><b>{p.name}{l.qty > 1 ? ` × ${l.qty}` : ''}</b><em>Size {l.size}{l.custom ? `, ${l.custom.dyeName.toLowerCase()} dye` : ''}</em></span><i className="num">{naira(linePrice(l))}</i></li> })}</ul>
            <dl className="num"><div><dt>Clothes</dt><dd>{naira(goods)}</dd></div><div><dt>Delivery, {z.days}</dt><dd>{fee ? naira(fee) : 'Free'}</dd></div><div><dt>Total</dt><dd>{naira(goods + fee)}</dd></div></dl>
            <button type="submit" className="btn btn--stitch">Place order<span className="num">{naira(goods + fee)}</span><span className="disc"><Icon name="nav" size={20} /></span></button>
            <p className="small">This is a practice shop. Nobody is charged, and your details stay on this device.</p>
          </div>
        </aside>
      </form>
    </div>
  )
}
