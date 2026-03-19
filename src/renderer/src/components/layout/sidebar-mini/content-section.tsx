import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

interface ContentSectionProps {
  title: string
  desc?: string
  children: React.JSX.Element
}

export default function ContentSection({
  title,
  desc,
  children,
}: ContentSectionProps) {
  return (
    <Card className='flex flex-1 flex-col pb-0 bg-transparent'>
      <CardHeader>
        <CardTitle className='text-text'>{title}</CardTitle>
        <CardDescription>{desc}</CardDescription>
      </CardHeader>
      <Separator />
      <CardContent className='h-[calc(100vh-200px)] overflow-scroll hide-scrollbar pb-0'>
        {children}
      </CardContent>
    </Card>
  )
}
