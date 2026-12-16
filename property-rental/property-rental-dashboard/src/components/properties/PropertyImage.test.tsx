import { render, screen, fireEvent } from '@testing-library/react'
import { PropertyImage } from './PropertyImage'

describe('PropertyImage', () => {
  it('renders an image when src is provided', () => {
    render(
      <PropertyImage
        src="https://example.com/photo.jpg"
        alt="Riverside Loft"
      />,
    )

    const image = screen.getByRole('img', { name: 'Riverside Loft' })
    expect(image).toHaveAttribute('src', 'https://example.com/photo.jpg')
  })

  it('shows placeholder when src is missing', () => {
    render(<PropertyImage src="" alt="Studio 12B" />)

    expect(screen.getByRole('img', { name: /no image available for studio 12b/i })).toBeInTheDocument()
    expect(screen.getByText('No image')).toBeInTheDocument()
  })

  it('shows placeholder when image fails to load', () => {
    render(
      <PropertyImage
        src="https://example.com/broken.jpg"
        alt="Broken Property"
      />,
    )

    const image = screen.getByRole('img', { name: 'Broken Property' })
    fireEvent.error(image)

    expect(screen.getByRole('img', { name: /no image available for broken property/i })).toBeInTheDocument()
  })
})
