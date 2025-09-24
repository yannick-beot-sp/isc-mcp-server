<a id="readme-top"></a>

<!-- PROJECT SHIELDS -->

[![Contributors][contributors-shield]][contributors-url]
[![Forks][forks-shield]][forks-url]
[![Stargazers][stars-shield]][stars-url]
[![Issues][issues-shield]][issues-url]
[![project_license][license-shield]][license-url]

<!-- PROJECT LOGO -->
<br />
<div align="center">
  <a href="https://github.com/yannick-beot-sp/isc-mcp-server">
    <img src="img/logo.png" alt="Logo" width="363" height="257">
  </a>

<h3 align="center">ISC MCP Server</h3>

  <p align="center">
    Proxy for SailPoint Identity Security Cloud MCP Server
    <br />
    <!--
    <a href="https://github.com/yannick-beot-sp/isc-mcp-server"><strong>Explore the docs »</strong></a>
    <br />
    <br />
    <a href="https://github.com/yannick-beot-sp/isc-mcp-server">View Demo</a>
    &middot;
    <a href="https://github.com/yannick-beot-sp/isc-mcp-server/issues/new?labels=bug&template=bug-report---.md">Report Bug</a>
    &middot;
    <a href="https://github.com/yannick-beot-sp/isc-mcp-server/issues/new?labels=enhancement&template=feature-request---.md">Request Feature</a>
    -->
  </p>
</div>

<!-- TABLE OF CONTENTS -->
<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
    </li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
        <li><a href="#personal-access-token-pat">Personal Access Token (PAT)</a></li>
        <li><a href="#environment-variables">Environment variables</a></li>
      </ul>
    </li>
    <li><a href="#usage">Usage</a></li>
    <li><a href="#development">Development</a></li>
    <li><a href="#contributing">Contributing</a></li>
    <li><a href="#license">License</a></li>
  </ol>
</details>

<!-- ABOUT THE PROJECT -->

## About The Project

This project consists of:

- A command line to be used by MCP Clients (Claude Desktop, VSCode, LM Studio, etc.)
- Classes and utils to define a stdio or HTTP MCP proxy to SailPoint Identity Security Cloud

<!-- GETTING STARTED -->

## Getting Started

### Prerequisites

Install [Node.js][node-url] version 22+.

### Personal Access Token (PAT)

Generate a personnal access token with the scope `sp:scopes:all` by following the documentation at 
https://developer.sailpoint.com/docs/api/v2025/authentication#generate-a-personal-access-token.

### Environment variables

As for [SailPoint CLI](https://developer.sailpoint.com/docs/tools/cli/#environment-variable-configuration), you can use environment variables to define the tenant URL and credentials.

| Name                 | Description                                                                |
| -------------------- | -------------------------------------------------------------------------- |
| `SAIL_BASE_URL`      | API base URL for your tenant (e.g. `https://{tenant}.api.identitynow.com`) |
| `SAIL_CLIENT_ID`     | Client ID of your PAT                                                      |
| `SAIL_CLIENT_SECRET` | Client Secret of your PAT                                                  |

<!-- USAGE EXAMPLES -->
## Usage

Usage depends on the MCP Client you are using. Here are a couple of examples

### Claude Desktop

Follow the procedures as described in https://modelcontextprotocol.io/docs/develop/connect-local-servers

Use the following snippet to add the server:

```json
{
  "command": "npx",
  "args": [
    "isc-mcp-server"
  ],
  "env": {
    "SAIL_BASE_URL": "https://...",
    "SAIL_CLIENT_ID": "...",
    "SAIL_CLIENT_SECRET": "..."
  }
}
```

In the example above, the environment variables are set directly in the config.
It could be set "system wide" so you wouldn't need to set it in the config file.

`claude_desktop_config.json` will look like:

```json
{
  "mcpServers": {
    "ISC": {
      "command": "npx",
      "args": [
        "isc-mcp-server"
      ],
      "env": {
        "SAIL_BASE_URL": "https://...",
        "SAIL_CLIENT_ID": "...",
        "SAIL_CLIENT_SECRET": "..."
      }
    }
  }
}
```

"ISC" is just an example. You can put another tool name.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- DEVELOPMENT -->
## Development

### Compile

```
npm run compile
```

or 

```
npm run watch
```


### Run

```
npm run start-mcp-inspector
```


<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTRIBUTING -->
## Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

If you have a suggestion that would make this better, please fork the repo and create a pull request. You can also simply open an issue with the tag "enhancement".
Don't forget to give the project a star! Thanks again!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### Top contributors:

<a href="https://github.com/yannick-beot-sp/isc-mcp-server/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=yannick-beot-sp/isc-mcp-server" alt="contrib.rocks image" />
</a>

<!-- LICENSE -->
## License

Distributed under MIT. See `LICENSE` for more information.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- MARKDOWN LINKS & IMAGES -->
<!-- https://www.markdownguide.org/basic-syntax/#reference-style-links -->

[contributors-shield]: https://img.shields.io/github/contributors/yannick-beot-sp/isc-mcp-server.svg?style=for-the-badge
[contributors-url]: https://github.com/yannick-beot-sp/isc-mcp-server/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/yannick-beot-sp/isc-mcp-server.svg?style=for-the-badge
[forks-url]: https://github.com/yannick-beot-sp/isc-mcp-server/network/members
[stars-shield]: https://img.shields.io/github/stars/yannick-beot-sp/isc-mcp-server.svg?style=for-the-badge
[stars-url]: https://github.com/yannick-beot-sp/isc-mcp-server/stargazers
[issues-shield]: https://img.shields.io/github/issues/yannick-beot-sp/isc-mcp-server.svg?style=for-the-badge
[issues-url]: https://github.com/yannick-beot-sp/isc-mcp-server/issues
[license-shield]: https://img.shields.io/github/license/yannick-beot-sp/isc-mcp-server.svg?style=for-the-badge
[license-url]: https://github.com/yannick-beot-sp/isc-mcp-server/blob/master/LICENSE.txt
[linkedin-shield]: https://img.shields.io/badge/-LinkedIn-black.svg?style=for-the-badge&logo=linkedin&colorB=555
[linkedin-url]: https://linkedin.com/in/linkedin_username
[product-screenshot]: images/screenshot.png
[Node-url]: https://nodejs.org/
