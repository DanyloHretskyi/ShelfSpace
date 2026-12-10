export const ITEM_NAME_MAX_LENGTH = 50

export function getItemNameLengthError(name: string, previousName?: string) {
  const trimmed = name.trim()
  if (trimmed.length > ITEM_NAME_MAX_LENGTH && trimmed !== previousName) {
    return `Enter an item name of ${ITEM_NAME_MAX_LENGTH} characters or fewer.`
  }
}
