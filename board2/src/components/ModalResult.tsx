interface ModalProps {
    success: boolean;
    message: string
  }

const ModalResult = (props: ModalProps) => {
    console.log({props})
    return(
        <div>{props.message}</div>
    )
}
export default ModalResult