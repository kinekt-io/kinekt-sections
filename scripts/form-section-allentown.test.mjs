import assert from 'node:assert/strict'
import test from 'node:test'
import { betaFormSectionAllentownToProps, createBetaFormSectionAllentownBlock } from '../dist/sections/form-section/allentown/form-section-allentown.payload.js'

const base = { theme: 'light', intro: { heading: 'Discuss your project' }, imagePosition: 'left' }
const form = { id: 'enquiry', embedCode: '<form data-contract-enquiry></form>' }

test('a URL button does not require or emit an unused form', () => {
  const props = betaFormSectionAllentownToProps({
    ...base, displayMode: 'button',
    form: 'unused-unpopulated-reference',
    cta: { label: 'Contact', destinationType: 'url', href: '/contact/' },
  })
  assert.equal(props.displayMode, 'button')
  assert.equal(props.cta.href, '/contact/')
  assert.equal(Object.hasOwn(props, 'form'), false)
  assert.equal(Object.hasOwn(props, 'modalTrigger'), false)
})

test('inline and dedicated modal modes retain their distinct form presentation', () => {
  const inline = betaFormSectionAllentownToProps({ ...base, displayMode: 'inline', form, modalTrigger: { label: 'Inactive opener' } })
  assert.equal(inline.form, form.embedCode)
  assert.equal(Object.hasOwn(inline, 'modalTrigger'), false)
  const modal = betaFormSectionAllentownToProps({ ...base, displayMode: 'modal', form, modalTrigger: { label: 'Book a call', style: 'secondary', icon: 'calendar' } })
  assert.equal(modal.form, form.embedCode)
  assert.deepEqual(modal.modalTrigger, { label: 'Book a call', style: 'secondary', icon: 'calendar' })
  assert.throws(() => betaFormSectionAllentownToProps({ ...base, displayMode: 'inline' }), /form must be an object/)
  assert.throws(() => betaFormSectionAllentownToProps({ ...base, displayMode: 'modal', form, modalTrigger: {} }), /modalTrigger.label must be non-empty/)
})

test('CMS validation requires only the active mode inputs', async () => {
  const fields = createBetaFormSectionAllentownBlock().fields
  const selectedForm = fields.find(field => field.name === 'form')
  const cta = fields.find(field => field.name === 'cta')
  const trigger = fields.find(field => field.name === 'modalTrigger')
  assert.equal(await selectedForm.validate(null, { siblingData: { displayMode: 'button' } }), true)
  assert.notEqual(await selectedForm.validate(null, { siblingData: { displayMode: 'inline' } }), true)
  assert.notEqual(await selectedForm.validate(null, { siblingData: { displayMode: 'modal' } }), true)
  assert.notEqual(await cta.validate(null, { siblingData: { displayMode: 'button' } }), true)
  assert.equal(await cta.validate(null, { siblingData: { displayMode: 'inline' } }), true)
  assert.notEqual(await trigger.validate({}, { siblingData: { displayMode: 'modal' } }), true)
  assert.equal(await trigger.validate({}, { siblingData: { displayMode: 'inline' } }), true)
})

test('unmigrated or invalid display modes cannot silently become inline forms', () => {
  assert.throws(() => betaFormSectionAllentownToProps({ ...base, form, formPresentation: { enabled: true, label: 'Old opener' } }), /displayMode must be inline, modal or button/)
  assert.throws(() => betaFormSectionAllentownToProps({ ...base, form, displayMode: 'unknown' }), /displayMode must be inline, modal or button/)
})
