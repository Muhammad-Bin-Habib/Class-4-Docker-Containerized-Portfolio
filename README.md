# Class 4: Introduction to Docker
## Containerizing a Portfolio Website Using Nginx

### Overview
This assignment demonstrates how to containerize a static personal portfolio website using Docker and Nginx. The website is packaged into a Docker image and deployed as a running container on an AWS EC2 Ubuntu instance.

### Technologies Used
- Docker
- Docker Hub
- Nginx (Alpine)
- AWS EC2 (Ubuntu)
- HTML, CSS, JavaScript

### Project Structure
```text
.
├── Dockerfile
├── index.html
├── styles.css
└── script.js
```

### Dockerfile
The Dockerfile uses the official Nginx Alpine image and copies the portfolio files into Nginx's default web directory.

```dockerfile
FROM nginx:alpine

COPY index.html /usr/share/nginx/html/
COPY styles.css /usr/share/nginx/html/
COPY script.js /usr/share/nginx/html/

EXPOSE 80
```

### Build the Docker Image
```bash
sudo docker build -t my-portfolio .
```

### Run the Container
```bash
sudo docker run -d --name portfolio-container -p 8081:80 my-portfolio
```

### Verify the Container
```bash
sudo docker ps
```

### Test the Website
```bash
curl -I http://localhost:8081
```

The container successfully returned an HTTP 200 OK response.

### Deployment
The portfolio was deployed on an AWS EC2 Ubuntu instance. Port 8081 was mapped on the host to port 80 inside the container.

The website can be accessed using:

```text
http://YOUR_EC2_PUBLIC_IP:8081
```

### Learning Outcomes
- Understanding Docker images and containers.
- Writing a Dockerfile.
- Building a custom Docker image.
- Running an Nginx container.
- Mapping container ports to EC2 host ports.
- Deploying a containerized website on AWS EC2.

### Author
**Muhammad Bin Habib**

[GitHub Profile](https://github.com/Muhammad-Bin-Habib)
