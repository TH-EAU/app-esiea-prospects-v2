import { HStack, IconButton, Image } from "@chakra-ui/react"
import { IoIosMoon,IoMdSunny } from "react-icons/io";
import { Link } from "react-router"

import { useColorMode } from "./ui/color-mode"

const Navbar = () => {
    const { toggleColorMode, colorMode } = useColorMode()
    return (
        <HStack alignItems="center" justify="space-between" >
            <Link to="/">
                <Image src="/app/images/esiea.png" w={100} alt="ESIEA Logo"/>
            </Link>
            <IconButton variant="ghost" onClick={toggleColorMode}>
                {colorMode === "dark" ? (<IoIosMoon />) : (<IoMdSunny />)}
            </IconButton>
        </HStack >
    )
}

export default Navbar