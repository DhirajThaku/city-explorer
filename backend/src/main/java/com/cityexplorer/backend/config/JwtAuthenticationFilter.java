package com.cityexplorer.backend.config;

import java.io.IOException;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.cityexplorer.backend.user.repository.UserRepository;
import com.cityexplorer.backend.user.service.JwtService;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import java.util.Collections;
import java.util.List;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final JwtService jwtService;

    // private final UserRepository userRepository;
    private final UserDetailsService userDetailsService;

    public JwtAuthenticationFilter(JwtService jwtService, UserDetailsService userDetailsService) {
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws IOException, ServletException {
        String header = request.getHeader("Authorization");

        if (header == null || !header.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = header.substring(7);

        try {
            Claims claims = jwtService.extractClaims(token);
            System.out.println("JWT validation successful");
            String email = claims.getSubject();

            // checking that after token validation the email which we have got from token
            // is exist or not
            if (email == null) {
                SecurityContextHolder.clearContext();
                response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Invalid JWT subject");
                return;
            }
            // var userOptional = userRepository.findByEmail(email);
            // if (userOptional.isEmpty()) {
            // SecurityContextHolder.clearContext();
            // response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "User not found");
            // return;
            // }
            // if (email == null || !userRepository.findByEmail(email).isPresent()) {
            // SecurityContextHolder.clearContext();
            // response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "User not found");
            // return;
            // }
            // var user = userOptional.get();
            UserDetails userDetails = userDetailsService.loadUserByUsername(email);
            if (SecurityContextHolder.getContext().getAuthentication() == null) {
                // UsernamePasswordAuthenticationToken authentication = new
                // UsernamePasswordAuthenticationToken(email,
                // null, Collections.emptyList());

                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                        userDetails,
                        null, userDetails.getAuthorities());
                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                SecurityContextHolder.getContext().setAuthentication(authentication);
                System.out.println("Spring Security authentication set: "
                        + (SecurityContextHolder.getContext().getAuthentication() != null));
            }

        } catch (ExpiredJwtException e) {
            SecurityContextHolder.clearContext();
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.getWriter().write("""
                    {
                        "status": 401,
                        "code": "ACCESS_TOKEN_EXPIRED",
                        "message": "Access token has expired"
                    }
                    """);

            return;
        } catch (JwtException | IllegalArgumentException | UsernameNotFoundException ex) {
            SecurityContextHolder.clearContext();

            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.getWriter().write("""
                    {
                        "status": 401,
                        "code": "INVALID_ACCESS_TOKEN",
                        "message": "Invalid access token"
                    }
                    """);
            return;
        }
        filterChain.doFilter(request, response);
    }
}
