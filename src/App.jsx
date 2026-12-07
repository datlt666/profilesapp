import { useState, useEffect } from 'react'
import {
  Button,
  Heading,
  Flex,
  View,
  Grid,
  Divider,
  Alert,
  Text,
} from '@aws-amplify/ui-react'
import { useAuthenticator } from '@aws-amplify/ui-react'
import { Amplify } from 'aws-amplify'
import '@aws-amplify/ui-react/styles.css'
import { generateClient } from 'aws-amplify/data'
import outputs from '../amplify_outputs.json'

Amplify.configure(outputs)

/**
 * @type {import('aws-amplify/data').Client<import('../amplify/data/resource').Schema>}
 */
const client = generateClient({
  authMode: 'userPool',
})

export default function App() {
  const [profiles, setProfiles] = useState(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const { signOut } = useAuthenticator((context) => [context.user])

  useEffect(() => {
    let active = true

    async function fetchUserProfiles() {
      try {
        const { data, errors } = await client.models.UserProfile.list()
        if (active) {
          if (errors?.length) {
            setLoadFailed(true)
          } else {
            setProfiles(data)
          }
        }
      } catch {
        if (active) setLoadFailed(true)
      }
    }

    fetchUserProfiles()
    return () => {
      active = false
    }
  }, [])

  return (
    <Flex
      className="App"
      justifyContent="center"
      alignItems="center"
      direction="column"
      width="70%"
      margin="0 auto"
    >
      <Heading level={1}>My Profile</Heading>
      <Divider />
      {loadFailed && (
        <Alert variation="error">Could not load your profile.</Alert>
      )}
      {!loadFailed && profiles === null && (
        <Text role="status">Loading your profile…</Text>
      )}
      {profiles?.length === 0 && <Text role="status">No profile found.</Text>}
      {profiles?.length > 0 && (
        <Grid
          margin="3rem 0"
          autoFlow="column"
          justifyContent="center"
          gap="2rem"
          alignContent="center"
        >
          {profiles.map((userprofile) => (
            <Flex
              key={userprofile.id || userprofile.email}
              direction="column"
              justifyContent="center"
              alignItems="center"
              gap="2rem"
              border="1px solid #ccc"
              padding="2rem"
              borderRadius="5%"
              className="box"
            >
              <View>
                <Heading level="3">{userprofile.email}</Heading>
              </View>
            </Flex>
          ))}
        </Grid>
      )}
      <Button onClick={signOut}>Sign Out</Button>
    </Flex>
  )
}
