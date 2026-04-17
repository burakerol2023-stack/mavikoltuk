import './globals.css'

export const metadata = {
  title: 'Meeting Challenge Mavi Koltuk',
  description: 'Anonim mesaj gönderme platformu',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no',
}

export default function RootLayout({ children }) {
  return (
    <html lang="tr">
      <body>
        {/* Animated Background */}
        <div className="bg-animated">
          <div className="bg-gradient" />
          <div className="bg-dots" />
          {[0,1,2,3,4].map(i => (
            <div key={i} style={{
              position: 'absolute',
              width: `${280 + i * 140}px`,
              height: `${280 + i * 140}px`,
              borderRadius: '50%',
              background: `radial-gradient(circle, rgba(37,99,235,${0.05 - i * 0.007}) 0%, transparent 65%)`,
              left: `${[15,70,40,85,10][i]}%`,
              top: `${[25,55,75,15,60][i]}%`,
              transform: 'translate(-50%, -50%)',
              animation: `drift ${10 + i * 4}s ease-in-out infinite alternate`,
              animationDelay: `${i * -3}s`,
            }} />
          ))}
        </div>
        <div style={{ position: 'relative', zIndex: 1 }}>
          {children}
        </div>
      </body>
    </html>
  )
}
