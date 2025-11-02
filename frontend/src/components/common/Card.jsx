const Card = ({ children, className = '', hover = true }) => {
  return (
    <div 
      className={`bg-white border border-gray-200 rounded-lg p-6 shadow-sm ${
        hover ? 'hover:shadow-md transition-shadow duration-200' : ''
      } ${className}`}
    >
      {children}
    </div>
  )
}

export default Card




