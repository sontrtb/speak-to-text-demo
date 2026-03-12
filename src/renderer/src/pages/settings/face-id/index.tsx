import ContentSection from '@/components/layout/sidebar-mini/content-section'
import { useState } from 'react'
import FaceIDIntrol from './components/face-id-introl';
import FaceIdSetup from './components/face-id-setup';

function FaceId() {
  const [isSetup, setIsSetup] = useState(false)

  return (
    <ContentSection
      title='Xác thực khuôn mặt'
    >
     
      <div>
        {
          isSetup ?
          <FaceIdSetup setIsSetup={setIsSetup}/>
          : <FaceIDIntrol setIsSetup={setIsSetup}/> 
        }
      </div>
    </ContentSection>
  )
}

export default FaceId