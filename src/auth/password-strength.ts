import type { ZxcvbnResult } from '@zxcvbn-ts/core'

export const MIN_PASSWORD_LENGTH = 12

let checker: Promise<(password: string, userInputs: string[]) => ZxcvbnResult> | undefined

function loadChecker() {
  checker ??= Promise.all([
    import('@zxcvbn-ts/core'),
    import('@zxcvbn-ts/language-common'),
    import('@zxcvbn-ts/language-en'),
  ]).then(([core, common, en]) => {
    const zxcvbn = new core.ZxcvbnFactory({
      translations: {
        ...en.translations,
        warnings: {
          ...en.translations.warnings,
          userInputs: "Don't use your name or email address in your password.",
        },
      },
      graphs: common.adjacencyGraphs,
      dictionary: { ...common.dictionary, ...en.dictionary },
    })
    return (password, userInputs) => zxcvbn.check(password, userInputs)
  })
  return checker
}

export async function checkPasswordStrength(password: string, userInputs: string[]) {
  const check = await loadChecker()
  return check(password, userInputs)
}
