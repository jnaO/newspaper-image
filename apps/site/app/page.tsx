import { SettingsTool } from './_tool/SettingsTool'
import styles from './_tool/tool.module.css'
import { Usage } from './_tool/Usage'

export default function Page() {
  return (
    <main className={styles.root}>
      <SettingsTool />
      <Usage />
    </main>
  )
}
