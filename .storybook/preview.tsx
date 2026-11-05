import type { Preview } from '@storybook/react'
import { MemoryRouter } from 'react-router-dom'
import '../src/styles/global.css'

const preview: Preview = {
  decorators: [
    (Story, context) => (
      <MemoryRouter
        initialEntries={[context.parameters.route ?? '/']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <div style={{ padding: 24 }}>
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
  parameters: {
    backgrounds: {
      default: 'ShelfSpace',
      values: [{ name: 'ShelfSpace', value: '#121413' }],
    },
    controls: { expanded: true },
  },
}
export default preview
