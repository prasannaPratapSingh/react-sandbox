const Docker = require('dockerode');
const docker = new Docker();

const runContainer = async (code) => {
    let container = null

    try {
        container = await docker.createContainer({
            Image: 'sandbox-image',
            Cmd: ['/bin/sh', 'entrypoint.sh'],
            Env: [`USER_CODE=${Buffer.from(code).toString('base64')}`],
            ExposedPorts: { '3001/tcp': {} },
            HostConfig: {
                PortBindings: {
                    '3001/tcp': [{ HostPort: '0' }]
                },
                Memory: 512 * 1024 * 1024,
                CpuPeriod: 100000,
                CpuQuota: 50000,
                NetworkMode: 'bridge',
                AutoRemove: false,
            },
        })

        await container.start()

        const containerInfo = await container.inspect()
        const assignedPort = containerInfo.NetworkSettings.Ports['3001/tcp'][0].HostPort
        const previewUrl = `http://localhost:${assignedPort}`

        // wait until preview server starts, then return immediately
        const logs = await waitForBuild(container, 120000)

        return { previewUrl, logs, containerId: container.id }

    } catch (err) {
        // only cleanup on error
        // on success, container stays alive to serve the preview
        if (container) {
            try { await container.stop() } catch (_) {}
            await container.remove()
        }
        throw err
    }
}

const waitForBuild = (container, timeout) => {
    return new Promise(async (resolve, reject) => {
        const timer = setTimeout(() => {
            reject(new Error(`Execution timed out after ${timeout / 1000} seconds`))
        }, timeout)

        try {
            const logStream = await container.logs({
                follow: true,
                stdout: true,
                stderr: true,
            })

            const logs = []

            logStream.on('data', (chunk) => {
                const text = chunk.toString('utf8')
                logs.push(text)

                // preview server started = build is done
                if (text.includes('Local:')) {
                    clearTimeout(timer)
                    resolve(logs.join(''))
                }
            })

            logStream.on('end', () => {
                clearTimeout(timer)
                resolve(logs.join(''))
            })

            logStream.on('error', (err) => {
                clearTimeout(timer)
                reject(err)
            })

        } catch (err) {
            clearTimeout(timer)
            reject(err)
        }
    })
}

module.exports = { runContainer }