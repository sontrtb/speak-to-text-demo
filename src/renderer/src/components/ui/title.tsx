interface ITitleProps {
    children: string
}

function Title(props: ITitleProps) {
    const { children } = props

    return (
        <h1 className="text-xl text-text">{children}</h1>
    )
}

export default Title