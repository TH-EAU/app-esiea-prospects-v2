import { HStack, IconButton, Image } from "@chakra-ui/react"
import { useColorMode } from "./ui/color-mode"
import { Link } from "react-router"
import { IoMdSunny, IoIosMoon } from "react-icons/io";

const Navbar = () => {
    const { toggleColorMode, colorMode } = useColorMode()
    return (
        <HStack alignItems="center" justify="space-between" >
            <Link to="/">
                <Image src="/images/esiea.png" w={100} />
            </Link>
            <IconButton variant="ghost" onClick={toggleColorMode}>
                {colorMode === "dark" ? (<IoIosMoon />) : (<IoMdSunny />)}
            </IconButton>
        </HStack >
    )
}

export default Navbar