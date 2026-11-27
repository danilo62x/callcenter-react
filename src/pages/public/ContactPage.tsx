import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useUiStore } from '@/stores/ui'
import { TextField, TextAreaField } from '@/components/ui/FormikField'
import IconBase from '@/components/ui/IconBase'

export default function ContactPage() {
  const { t } = useTranslation()
  usePageTitle(t('contact.title'))
  const notify = useUiStore((s) => s.notifySuccess)

  const schema = Yup.object({
    name: Yup.string().required(t('contact.form.errors.name')),
    email: Yup.string().email(t('contact.form.errors.email')).required(t('contact.form.errors.email')),
    subject: Yup.string().required(t('contact.form.errors.subject')),
    message: Yup.string().min(10, t('contact.form.errors.message')).required(t('contact.form.errors.message')),
  })

  const info = [
    { icon: 'mail', label: t('contact.info.email'), value: 'vendas@nimbuscall.com' },
    { icon: 'phone', label: t('contact.info.phone'), value: '+55 11 4000-1234' },
    { icon: 'map-pin', label: t('contact.info.address'), value: t('contact.info.addressValue') },
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold text-heading sm:text-4xl">{t('contact.title')}</h1>
        <p className="mt-3 text-muted">{t('contact.subtitle')}</p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          {info.map((i) => (
            <div key={i.label} className="surface-card flex items-start gap-4 rounded-2xl border p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={i.icon} size={20} />
              </span>
              <div>
                <p className="text-sm font-medium text-heading">{i.label}</p>
                <p className="mt-0.5 text-sm text-muted">{i.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="surface-card rounded-2xl border p-6 md:p-8">
          <Formik
            initialValues={{ name: '', email: '', subject: '', message: '' }}
            validationSchema={schema}
            onSubmit={(values, { resetForm, setSubmitting }) => {
              setTimeout(() => {
                notify(t('contact.form.success'))
                resetForm()
                setSubmitting(false)
              }, 500)
            }}
          >
            {({ isSubmitting }) => (
              <Form className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <TextField name="name" label={t('contact.form.name')} placeholder="Maria Silva" />
                  <TextField name="email" label={t('contact.form.email')} type="email" placeholder="seu@email.com" />
                </div>
                <TextField name="subject" label={t('contact.form.subject')} placeholder={t('contact.form.subject')} />
                <TextAreaField name="message" label={t('contact.form.message')} rows={5} placeholder={t('contact.form.message')} />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex h-11 w-full items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 focus-ring disabled:opacity-60"
                >
                  {isSubmitting ? t('contact.form.sending') : t('contact.form.send')}
                </button>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </div>
  )
}
