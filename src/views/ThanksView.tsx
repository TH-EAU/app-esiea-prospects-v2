import { Button, Center, Container, Heading, Stack } from "@chakra-ui/react"
import { Link, useParams } from "react-router"

const ThanksView = () => {
    const { exhibitionId } = useParams();

    return (
        <Container>
            <Center>
                <Stack alignItems="center" >
                    <Heading>
                        Merci!
                    </Heading>
                    <Link to={`/prospects/new/${exhibitionId}`}>
                        <Button>S&apos;inscrire en tant que prospect</Button>
                    </Link>
                </Stack>
            </Center>
        </Container>
    )
}

export default ThanksView