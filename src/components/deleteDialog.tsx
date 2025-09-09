import { Button, Dialog, Input, Portal } from "@chakra-ui/react"
import { type ChangeEvent,useState } from "react"
import { IoMdTrash } from "react-icons/io"

const DeleteDialog = ({ numItemsToDelete, callback }: { numItemsToDelete: number, callback: Function }) => {
    const [inputValue, setInputValue] = useState<string>("")

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        setInputValue(e.target.value);
    };

    return (
        <>
            <Portal>
                <Dialog.Backdrop />
                <Dialog.Positioner>
                    <Dialog.Content>
                        <Dialog.Header>
                            <Dialog.Title>Attention</Dialog.Title>
                        </Dialog.Header>
                        <Dialog.Body>
                            Vous allez supprimer {numItemsToDelete} prospect(s). Écrire &quot;SUPPRIMER&quot; ci-dessous pour débloquer l&apos;actionneur.
                            <Input value={inputValue} onChange={handleChange}></Input>
                        </Dialog.Body>
                        <Dialog.Footer>
                            <Dialog.ActionTrigger asChild>
                                <Button variant="outline">Annuler</Button>
                            </Dialog.ActionTrigger>
                            <Dialog.ActionTrigger asChild>
                                <Button color="red.400" variant="outline" size="sm" onClick={() => callback()} disabled={inputValue !== "SUPPRIMER"}>
                                    <IoMdTrash />
                                    Supprimer
                                </Button>
                            </Dialog.ActionTrigger>
                        </Dialog.Footer>
                    </Dialog.Content>
                </Dialog.Positioner>
            </Portal>
        </>
    )
}

export default DeleteDialog