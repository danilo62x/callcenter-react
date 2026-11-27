import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import type { Disposition } from '@/data/types'
import { SelectField, TextAreaField } from '@/components/ui/FormikField'
import IconBase from '@/components/ui/IconBase'

const OPTIONS: Exclude<Disposition, ''>[] = ['sale', 'callback', 'resolved', 'not-interested', 'no-answer', 'voicemail']

interface Props {
  initialDisposition?: Disposition
  initialNotes?: string
  onSubmit: (disposition: Disposition, notes: string) => void
  disabled?: boolean
}

/** Wrap-up form: disposition (tabulação) + free-text notes. */
export default function DispositionForm({ initialDisposition = '', initialNotes = '', onSubmit, disabled }: Props) {
  const { t } = useTranslation()

  const schema = Yup.object({
    disposition: Yup.string().required(t('disposition.placeholder')),
    notes: Yup.string(),
  })

  return (
    <Formik
      enableReinitialize
      initialValues={{ disposition: initialDisposition, notes: initialNotes }}
      validationSchema={schema}
      onSubmit={(values) => onSubmit(values.disposition as Disposition, values.notes)}
    >
      {() => (
        <Form className="space-y-4">
          <SelectField name="disposition" label={t('disposition.label')} disabled={disabled}>
            <option value="">{t('disposition.placeholder')}</option>
            {OPTIONS.map((o) => (
              <option key={o} value={o}>
                {t(`disposition.${o}`)}
              </option>
            ))}
          </SelectField>

          <TextAreaField
            name="notes"
            label={t('softphone.notes')}
            rows={4}
            placeholder={t('softphone.notesPlaceholder')}
            disabled={disabled}
          />

          <button
            type="submit"
            disabled={disabled}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 focus-ring disabled:cursor-not-allowed disabled:opacity-50"
          >
            <IconBase name="check" size={16} />
            {t('softphone.saveDisposition')}
          </button>
        </Form>
      )}
    </Formik>
  )
}
