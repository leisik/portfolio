import TechText from './tech-text/TechText'

export function TitleText({ children, hover = false, reveal = true }: { children: string; hover?: boolean; reveal?: boolean }) {
  return <span className="title-text">
    {children.split(/(\s+)/).map((part, index) => !part.trim() ? part :
      <TechText
        key={index}
        text={part}
        hover={hover}
        intro={reveal ? 'type' : 'none'}
        introDuration={0.85}
        sweep={false}
        draggable={false}
        clickKick={false}
        labels={false}
        dashLength={2}
        dashGap={1}
        strokeWidth={0.75}
      />
    )}
  </span>
}
