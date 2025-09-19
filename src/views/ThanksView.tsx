import { Button, Center, Container, Heading, Stack } from "@chakra-ui/react"
import { Link, useParams } from "react-router"

const ThanksView = () => {
    const { exhibitionId } = useParams();

    return (
        <Container>
            <Center>
                <Stack alignItems="center" >
                    <Heading>
                        Merci&nbsp;! 😊
                    </Heading>
                    <Link to={`/prospects/new/${exhibitionId}`}>
                        <Button>Inscrire une autre personne</Button>
                    </Link>
                </Stack>
            </Center>
        </Container>
    )
}

export default ThanksView